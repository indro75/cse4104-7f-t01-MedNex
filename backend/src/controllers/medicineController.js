const MedicineModel = require('../models/medicineModel');
const { validateInteractionInput } = require('../utils/validators');
const config = require('../config/env');

/**
 * Search commercial Bangladeshi medicines by brand name, generic name, or manufacturer
 * @route GET /api/medicines/search  |  GET /api/medicines
 */
async function searchMedicines(req, res, next) {
  try {
    const { q, manufacturer, therapeutic_class } = req.query;
    const results = await MedicineModel.searchMedicines({
      q,
      manufacturer,
      therapeuticClass: therapeutic_class
    });

    return res.status(200).json({
      success: true,
      count: results.length,
      results,
      caution:
        'Medication information is provided for health literacy only. Never start, stop, or alter dosages without a certified doctor.',
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Retrieve single medicine details by ID
 * @route GET /api/medicines/:id
 */
async function getMedicineById(req, res, next) {
  try {
    const medicine = await MedicineModel.findMedicineById(req.params.id);
    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: `Medicine '${req.params.id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      medicine,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Evaluate drug-drug interactions between two concurrent medications
 * @route POST /api/medicines/interact
 */
async function checkDrugInteraction(req, res, next) {
  try {
    const { isValid, errors } = validateInteractionInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const { drug1, drug2 } = req.body;
    const evaluation = await MedicineModel.checkInteraction(drug1, drug2);

    if (evaluation.interaction_found) {
      return res.status(200).json({
        success: true,
        interaction_found: true,
        drug1: evaluation.drug1_generic,
        drug2: evaluation.drug2_generic,
        severity: evaluation.interaction.severity,
        effect: evaluation.interaction.effect,
        recommendation: evaluation.interaction.recommendation,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      interaction_found: false,
      drug1: evaluation.drug1_generic,
      drug2: evaluation.drug2_generic,
      severity: 'None Known in Registry',
      effect:
        'No documented contraindication found between these entries in the MedNex safety matrix.',
      recommendation:
        'Always verify concurrent medications with your prescribing physician or registered pharmacist.',
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  searchMedicines,
  getMedicineById,
  checkDrugInteraction
};
