const { pool, query, warnDbFallback } = require('../config/db');

// In-memory BMI log store fallback for offline/testing development
const memoryBmiLogs = [];

/**
 * Compute BMI, WHO Adult Category, BMR estimate (Mifflin-St Jeor), and daily water target
 */
function computeFitnessMetrics({ weight_kg, height_cm, age = 28, gender = 'Male' }) {
  const weight = Number(weight_kg);
  const heightCm = Number(height_cm);
  const heightM = heightCm / 100;
  const bmi = Number((weight / (heightM * heightM)).toFixed(2));

  let category = 'Normal weight';
  let guidance =
    'Your BMI is within the healthy adult reference range. Maintain balanced nutrition and regular physical activity.';

  if (bmi < 18.5) {
    category = 'Underweight';
    guidance =
      'Your BMI falls below 18.5. Consider nutrient-dense meals and consult a physician or dietitian if weight loss was unintentional.';
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    category = 'Normal weight';
    guidance =
      'Your BMI is within the WHO healthy weight range (18.5–24.9). Continue regular hydration and 150 minutes of weekly moderate exercise.';
  } else if (bmi >= 25 && bmi <= 29.9) {
    category = 'Overweight';
    guidance =
      'Your BMI falls in the overweight range (25.0–29.9). Gradual dietary calorie balance and brisk daily walking can support metabolic health.';
  } else if (bmi >= 30 && bmi <= 34.9) {
    category = 'Obese Class I';
    guidance =
      'Your BMI is in Obese Class I (30.0–34.9). Discuss a personalized weight management and cardiometabolic screening plan with a physician.';
  } else {
    category = 'Obese Class II';
    guidance =
      'Your BMI is 35.0 or higher (Obese Class II+). Professional medical evaluation is recommended to assess cardiovascular and endocrine risk factors.';
  }

  // Mifflin-St Jeor Basal Metabolic Rate (BMR)
  const ageNum = Number(age) || 28;
  const baseBmr = 10 * weight + 6.25 * heightCm - 5 * ageNum;
  const bmr = Math.round(String(gender).toLowerCase() === 'female' ? baseBmr - 161 : baseBmr + 5);

  // Recommended daily hydration (~35 mL per kg)
  const water_target_liters = Number(((weight * 35) / 1000).toFixed(2));

  return {
    bmi,
    category,
    bmr,
    water_target_liters,
    guidance
  };
}

/**
 * BMI Log Model & Repository
 */
class BmiLogModel {
  static async createBmiLog({
    user_id,
    date = new Date().toISOString().split('T')[0],
    weight_kg,
    height_cm,
    bmi,
    category,
    notes = null
  }) {
    const now = new Date();
    const record = {
      id: memoryBmiLogs.length + 1,
      user_id,
      date,
      weight_kg: Number(weight_kg),
      height_cm: Number(height_cm),
      bmi: Number(bmi),
      category,
      notes: notes ? notes.trim() : null,
      created_at: now
    };

    if (pool) {
      try {
        const sql = `
          INSERT INTO bmi_logs (user_id, date, weight_kg, height_cm, bmi, category, notes, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *;
        `;
        const values = [
          record.user_id,
          record.date,
          record.weight_kg,
          record.height_cm,
          record.bmi,
          record.category,
          record.notes,
          record.created_at
        ];
        const res = await query(sql, values);
        return res.rows[0];
      } catch (err) {
        if (err.code === '23503') {
          const fkError = new Error('Associated user does not exist.');
          fkError.statusCode = 400;
          throw fkError;
        }
        warnDbFallback('BmiLogModel', `DB write failed (${err.message})`);
      }
    }

    memoryBmiLogs.push(record);
    return record;
  }

  static async getHistoryByUser(userId) {
    if (pool) {
      try {
        const res = await query(
          `SELECT * FROM bmi_logs WHERE user_id = $1 ORDER BY date DESC, created_at DESC;`,
          [userId]
        );
        return res.rows;
      } catch (err) {
        warnDbFallback('BmiLogModel', `DB query failed (${err.message})`);
      }
    }

    return memoryBmiLogs
      .filter((entry) => entry.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  static clearMemoryStore() {
    memoryBmiLogs.length = 0;
  }
}

module.exports = BmiLogModel;
module.exports.computeFitnessMetrics = computeFitnessMetrics;
