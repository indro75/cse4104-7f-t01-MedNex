const BmiLogModel = require('../models/bmiLogModel');
const { computeFitnessMetrics } = require('../models/bmiLogModel');
const HealthActivityModel = require('../models/healthActivityModel');
const { validateBmiInput } = require('../utils/validators');
const config = require('../config/env');

/**
 * Calculate BMI, WHO classification, BMR & log entry when authenticated
 * @route POST /api/fitness/bmi
 */
async function calculateAndLogBmi(req, res, next) {
  try {
    const { isValid, errors } = validateBmiInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'BMI calculation validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const { weight_kg, height_cm, age, gender, notes, date } = req.body;
    const effectiveAge = age || (req.user && req.user.age) || 28;
    const effectiveGender = gender || (req.user && req.user.gender) || 'Male';

    const metrics = computeFitnessMetrics({
      weight_kg,
      height_cm,
      age: effectiveAge,
      gender: effectiveGender
    });

    let loggedEntry = null;
    if (req.user) {
      loggedEntry = await BmiLogModel.createBmiLog({
        user_id: req.user.id,
        date: date || new Date().toISOString().split('T')[0],
        weight_kg,
        height_cm,
        bmi: metrics.bmi,
        category: metrics.category,
        notes: notes || null
      });

      await HealthActivityModel.createActivity({
        user_id: req.user.id,
        type: 'bmi_log',
        title: `Logged BMI: ${metrics.bmi} (${metrics.category})`,
        summary: `Weight: ${weight_kg} kg, Height: ${height_cm} cm. Daily hydration target: ${metrics.water_target_liters} L.`,
        tag: 'Fitness',
        severity: metrics.category === 'Normal weight' ? 'Normal' : 'Moderate'
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      weight_kg: Number(weight_kg),
      height_cm: Number(height_cm),
      bmi: metrics.bmi,
      category: metrics.category,
      bmr: metrics.bmr,
      water_target_liters: metrics.water_target_liters,
      guidance: metrics.guidance,
      note: 'BMI is a general screening metric and not a complete clinical assessment of body composition.',
      saved: Boolean(loggedEntry),
      log: loggedEntry,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Retrieve authenticated patient's longitudinal BMI & weight logs
 * @route GET /api/fitness/bmi-history
 */
async function getBmiHistory(req, res, next) {
  try {
    const history = await BmiLogModel.getHistoryByUser(req.user.id);
    return res.status(200).json({
      success: true,
      count: history.length,
      history,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  calculateAndLogBmi,
  getBmiHistory
};
