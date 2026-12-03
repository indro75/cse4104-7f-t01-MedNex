const { pool, query, warnDbFallback } = require('../config/db');

// In-memory medicine & interaction stores for offline/testing development
const memoryMedicines = new Map();
const memoryInteractions = [];

/**
 * Normalize medicine strings for flexible matching against brand or generic names
 */
function normalizeDrugName(name = '') {
  return String(name).trim().toLowerCase();
}

/**
 * Medicine & Drug Interaction Model
 */
class MedicineModel {
  /**
   * Create/seed a commercial medicine record
   */
  static async createMedicine({
    id,
    brand_name,
    generic_name,
    therapeutic_class,
    manufacturer,
    dosage_form,
    strength,
    price_bdt = 0,
    indications = [],
    side_effects = [],
    precautions = [],
    pregnancy_category = 'N/A',
    food_relation = 'Consult physician or label'
  }) {
    const medId =
      id ||
      `med-${brand_name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${strength
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')}`.slice(0, 50);

    const record = {
      id: medId,
      brand_name: brand_name.trim(),
      generic_name: generic_name.trim(),
      therapeutic_class: therapeutic_class.trim(),
      manufacturer: manufacturer.trim(),
      dosage_form: dosage_form.trim(),
      strength: strength.trim(),
      price_bdt: Number(price_bdt) || 0,
      indications: Array.isArray(indications) ? indications : [],
      side_effects: Array.isArray(side_effects) ? side_effects : [],
      precautions: Array.isArray(precautions) ? precautions : [],
      pregnancy_category: pregnancy_category || 'N/A',
      food_relation: food_relation || ''
    };

    if (pool) {
      try {
        const sql = `
          INSERT INTO medicines (
            id, brand_name, generic_name, therapeutic_class, manufacturer,
            dosage_form, strength, price_bdt, indications, side_effects,
            precautions, pregnancy_category, food_relation
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          RETURNING *;
        `;
        const values = [
          record.id,
          record.brand_name,
          record.generic_name,
          record.therapeutic_class,
          record.manufacturer,
          record.dosage_form,
          record.strength,
          record.price_bdt,
          JSON.stringify(record.indications),
          JSON.stringify(record.side_effects),
          JSON.stringify(record.precautions),
          record.pregnancy_category,
          record.food_relation
        ];
        const res = await query(sql, values);
        return res.rows[0];
      } catch (err) {
        if (err.code === '23505') {
          const dupErr = new Error(`Medicine with ID '${record.id}' already exists.`);
          dupErr.statusCode = 409;
          throw dupErr;
        }
        warnDbFallback('MedicineModel', `DB write failed (${err.message})`);
      }
    }

    memoryMedicines.set(record.id, record);
    return record;
  }

  /**
   * Find medicine by ID
   */
  static async findMedicineById(id) {
    if (!id) return null;

    if (pool) {
      try {
        const res = await query(`SELECT * FROM medicines WHERE id = $1 LIMIT 1;`, [id]);
        return res.rows[0] || null;
      } catch (err) {
        warnDbFallback('MedicineModel', `DB query failed (${err.message})`);
      }
    }

    return memoryMedicines.get(id) || null;
  }

  /**
   * Search medicines by brand name, generic name, therapeutic class, or manufacturer
   */
  static async searchMedicines({ q, manufacturer, therapeuticClass } = {}) {
    if (pool) {
      try {
        const conditions = [];
        const values = [];
        let index = 1;

        if (q) {
          conditions.push(`(
            LOWER(brand_name) LIKE $${index} OR
            LOWER(generic_name) LIKE $${index} OR
            LOWER(therapeutic_class) LIKE $${index}
          )`);
          values.push(`%${normalizeDrugName(q)}%`);
          index++;
        }

        if (manufacturer) {
          conditions.push(`LOWER(manufacturer) LIKE $${index}`);
          values.push(`%${normalizeDrugName(manufacturer)}%`);
          index++;
        }

        if (therapeuticClass) {
          conditions.push(`LOWER(therapeutic_class) LIKE $${index}`);
          values.push(`%${normalizeDrugName(therapeuticClass)}%`);
          index++;
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const res = await query(`SELECT * FROM medicines ${whereClause} ORDER BY brand_name ASC;`, values);
        return res.rows;
      } catch (err) {
        warnDbFallback('MedicineModel', `DB search failed (${err.message})`);
      }
    }

    let results = Array.from(memoryMedicines.values());

    if (q) {
      const term = normalizeDrugName(q);
      results = results.filter(
        (m) =>
          m.brand_name.toLowerCase().includes(term) ||
          m.generic_name.toLowerCase().includes(term) ||
          m.therapeutic_class.toLowerCase().includes(term)
      );
    }

    if (manufacturer) {
      const mfg = normalizeDrugName(manufacturer);
      results = results.filter((m) => m.manufacturer.toLowerCase().includes(mfg));
    }

    if (therapeuticClass) {
      const tc = normalizeDrugName(therapeuticClass);
      results = results.filter((m) => m.therapeutic_class.toLowerCase().includes(tc));
    }

    return results.sort((a, b) => a.brand_name.localeCompare(b.brand_name));
  }

  /**
   * Resolve a user-entered brand name (e.g. "Napa", "Seclo", "Entacyd") to generic active ingredient
   */
  static async resolveGenericName(inputName) {
    const normalized = normalizeDrugName(inputName);
    if (!normalized) return '';

    const matches = await this.searchMedicines({ q: normalized });
    const exactBrand = matches.find((m) => m.brand_name.toLowerCase() === normalized);
    if (exactBrand) return exactBrand.generic_name;
    const partialBrand = matches.find((m) => m.brand_name.toLowerCase().includes(normalized));
    if (partialBrand) return partialBrand.generic_name;

    return inputName.trim();
  }

  /**
   * Create/seed a drug-drug interaction rule
   */
  static async createInteraction({ drug1, drug2, severity, effect, recommendation }) {
    const record = {
      id: memoryInteractions.length + 1,
      drug1: drug1.trim(),
      drug2: drug2.trim(),
      severity: severity.trim(),
      effect: effect.trim(),
      recommendation: recommendation.trim()
    };

    if (pool) {
      try {
        // Avoid duplicate seed rows
        const existingRes = await query(
          `SELECT * FROM drug_interactions
           WHERE (LOWER(drug1) = LOWER($1) AND LOWER(drug2) = LOWER($2))
              OR (LOWER(drug1) = LOWER($2) AND LOWER(drug2) = LOWER($1))
           LIMIT 1;`,
          [record.drug1, record.drug2]
        );
        if (existingRes.rows.length > 0) {
          return existingRes.rows[0];
        }

        const res = await query(
          `INSERT INTO drug_interactions (drug1, drug2, severity, effect, recommendation)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING *;`,
          [record.drug1, record.drug2, record.severity, record.effect, record.recommendation]
        );
        return res.rows[0];
      } catch (err) {
        warnDbFallback('MedicineModel', `DB interaction write failed (${err.message})`);
      }
    }

    const existsMem = memoryInteractions.find(
      (i) =>
        (i.drug1.toLowerCase() === record.drug1.toLowerCase() &&
          i.drug2.toLowerCase() === record.drug2.toLowerCase()) ||
        (i.drug1.toLowerCase() === record.drug2.toLowerCase() &&
          i.drug2.toLowerCase() === record.drug1.toLowerCase())
    );
    if (existsMem) return existsMem;

    memoryInteractions.push(record);
    return record;
  }

  /**
   * Check interaction between two medications (supports both brand & generic names, reciprocal lookup)
   */
  static async checkInteraction(inputDrug1, inputDrug2) {
    const resolved1 = await this.resolveGenericName(inputDrug1);
    const resolved2 = await this.resolveGenericName(inputDrug2);

    const d1 = normalizeDrugName(resolved1);
    const d2 = normalizeDrugName(resolved2);
    const raw1 = normalizeDrugName(inputDrug1);
    const raw2 = normalizeDrugName(inputDrug2);

    let allInteractions = [];

    if (pool) {
      try {
        const res = await query(`SELECT * FROM drug_interactions;`);
        allInteractions = res.rows;
      } catch (err) {
        warnDbFallback('MedicineModel', `DB interaction read failed (${err.message})`);
        allInteractions = [...memoryInteractions];
      }
    } else {
      allInteractions = [...memoryInteractions];
    }

    const matchDrugToken = (stored, candidateA, candidateB) => {
      const s = stored.toLowerCase();
      return (
        s === candidateA ||
        s === candidateB ||
        (candidateA && (s.includes(candidateA) || candidateA.includes(s))) ||
        (candidateB && (s.includes(candidateB) || candidateB.includes(s)))
      );
    };

    const matched = allInteractions.find((rule) => {
      const pairForward =
        matchDrugToken(rule.drug1, d1, raw1) && matchDrugToken(rule.drug2, d2, raw2);
      const pairReverse =
        matchDrugToken(rule.drug1, d2, raw2) && matchDrugToken(rule.drug2, d1, raw1);
      return pairForward || pairReverse;
    });

    return {
      drug1_input: inputDrug1.trim(),
      drug2_input: inputDrug2.trim(),
      drug1_generic: resolved1,
      drug2_generic: resolved2,
      interaction_found: Boolean(matched),
      interaction: matched || null
    };
  }

  static async countMedicines() {
    if (pool) {
      try {
        const res = await query(`SELECT COUNT(*)::int as total FROM medicines;`);
        return res.rows[0].total;
      } catch (err) {
        warnDbFallback('MedicineModel', `DB count failed (${err.message})`);
      }
    }
    return memoryMedicines.size;
  }

  static async countInteractions() {
    if (pool) {
      try {
        const res = await query(`SELECT COUNT(*)::int as total FROM drug_interactions;`);
        return res.rows[0].total;
      } catch (err) {
        warnDbFallback('MedicineModel', `DB count failed (${err.message})`);
      }
    }
    return memoryInteractions.length;
  }

  static clearMemoryStore() {
    memoryMedicines.clear();
    memoryInteractions.length = 0;
  }
}

module.exports = MedicineModel;
