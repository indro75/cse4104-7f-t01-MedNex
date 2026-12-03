const { pool, query, warnDbFallback } = require('../config/db');

// In-memory ambulance store fallback for offline/testing development
const memoryAmbulances = new Map();

/**
 * Ambulance Model & Repository
 * Handles 24/7 Khulna ambulance fleets, life-support capabilities, and response times
 */
class AmbulanceModel {
  /**
   * Register or create an ambulance provider entry
   */
  static async createAmbulance({
    id,
    name,
    type,
    base_location,
    coverage_area,
    phone,
    alternate_phone = null,
    available_24_7 = true,
    has_oxygen = true,
    has_ventilator = false,
    estimated_response_time = '15-25 mins'
  }) {
    const ambId =
      id ||
      `amb-${name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 30)}`;

    const record = {
      id: ambId,
      name: name.trim(),
      type: type.trim(),
      base_location: base_location.trim(),
      coverage_area: coverage_area.trim(),
      phone: phone.trim(),
      alternate_phone: alternate_phone ? alternate_phone.trim() : null,
      available_24_7: Boolean(available_24_7),
      has_oxygen: Boolean(has_oxygen),
      has_ventilator: Boolean(has_ventilator),
      estimated_response_time: estimated_response_time.trim()
    };

    if (pool) {
      try {
        const sql = `
          INSERT INTO ambulances (
            id, name, type, base_location, coverage_area, phone, alternate_phone,
            available_24_7, has_oxygen, has_ventilator, estimated_response_time
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          RETURNING *;
        `;
        const values = [
          record.id,
          record.name,
          record.type,
          record.base_location,
          record.coverage_area,
          record.phone,
          record.alternate_phone,
          record.available_24_7,
          record.has_oxygen,
          record.has_ventilator,
          record.estimated_response_time
        ];
        const res = await query(sql, values);
        return res.rows[0];
      } catch (err) {
        if (err.code === '23505') {
          const duplicateError = new Error(`Ambulance with ID '${record.id}' already exists.`);
          duplicateError.statusCode = 409;
          throw duplicateError;
        }
        warnDbFallback('AmbulanceModel', `DB write failed (${err.message})`);
      }
    }

    memoryAmbulances.set(record.id, record);
    return record;
  }

  /**
   * Find ambulance by ID
   */
  static async findAmbulanceById(id) {
    if (!id) return null;

    if (pool) {
      try {
        const sql = `SELECT * FROM ambulances WHERE id = $1 LIMIT 1;`;
        const res = await query(sql, [id]);
        return res.rows[0] || null;
      } catch (err) {
        warnDbFallback('AmbulanceModel', `DB query failed (${err.message})`);
      }
    }

    return memoryAmbulances.get(id) || null;
  }

  /**
   * Search and filter Khulna 24/7 ambulance providers
   */
  static async getAmbulances({ type, hasOxygen, hasVentilator, available247, area, search } = {}) {
    if (pool) {
      try {
        const conditions = [];
        const values = [];
        let index = 1;

        if (type) {
          conditions.push(`LOWER(type) LIKE $${index}`);
          values.push(`%${type.toLowerCase().trim()}%`);
          index++;
        }

        if (hasOxygen !== undefined) {
          conditions.push(`has_oxygen = $${index}`);
          values.push(Boolean(hasOxygen));
          index++;
        }

        if (hasVentilator !== undefined) {
          conditions.push(`has_ventilator = $${index}`);
          values.push(Boolean(hasVentilator));
          index++;
        }

        if (available247 !== undefined) {
          conditions.push(`available_24_7 = $${index}`);
          values.push(Boolean(available247));
          index++;
        }

        if (area) {
          conditions.push(`(LOWER(base_location) LIKE $${index} OR LOWER(coverage_area) LIKE $${index})`);
          values.push(`%${area.toLowerCase().trim()}%`);
          index++;
        }

        if (search) {
          conditions.push(`(LOWER(name) LIKE $${index} OR LOWER(base_location) LIKE $${index} OR LOWER(type) LIKE $${index})`);
          values.push(`%${search.toLowerCase().trim()}%`);
          index++;
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const sql = `SELECT * FROM ambulances ${whereClause} ORDER BY has_ventilator DESC, has_oxygen DESC, name ASC;`;
        const res = await query(sql, values);
        return res.rows;
      } catch (err) {
        warnDbFallback('AmbulanceModel', `DB search failed (${err.message})`);
      }
    }

    let results = Array.from(memoryAmbulances.values());

    if (type) {
      const t = type.toLowerCase().trim();
      results = results.filter((a) => a.type.toLowerCase().includes(t));
    }

    if (hasOxygen !== undefined) {
      const ox = Boolean(hasOxygen);
      results = results.filter((a) => a.has_oxygen === ox);
    }

    if (hasVentilator !== undefined) {
      const vent = Boolean(hasVentilator);
      results = results.filter((a) => a.has_ventilator === vent);
    }

    if (available247 !== undefined) {
      const avail = Boolean(available247);
      results = results.filter((a) => a.available_24_7 === avail);
    }

    if (area) {
      const ar = area.toLowerCase().trim();
      results = results.filter(
        (a) => a.base_location.toLowerCase().includes(ar) || a.coverage_area.toLowerCase().includes(ar)
      );
    }

    if (search) {
      const q = search.toLowerCase().trim();
      results = results.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.base_location.toLowerCase().includes(q) ||
          a.type.toLowerCase().includes(q)
      );
    }

    return results.sort(
      (a, b) => Number(b.has_ventilator) - Number(a.has_ventilator) || Number(b.has_oxygen) - Number(a.has_oxygen)
    );
  }

  /**
   * Count total ambulance providers
   */
  static async countAmbulances() {
    if (pool) {
      try {
        const res = await query(`SELECT COUNT(*)::int as total FROM ambulances;`);
        return res.rows[0].total;
      } catch (err) {
        warnDbFallback('AmbulanceModel', `DB count failed (${err.message})`);
      }
    }
    return memoryAmbulances.size;
  }

  static clearMemoryStore() {
    memoryAmbulances.clear();
  }
}

module.exports = AmbulanceModel;
