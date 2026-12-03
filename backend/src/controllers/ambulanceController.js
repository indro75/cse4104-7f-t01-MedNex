const AmbulanceModel = require('../models/ambulanceModel');
const config = require('../config/env');

function parseBool(value) {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true || value === '1') return true;
  if (value === 'false' || value === false || value === '0') return false;
  return null;
}

/**
 * List verified 24/7 Khulna ambulance fleets with equipment filters
 * @route GET /api/ambulances
 */
async function listAmbulances(req, res, next) {
  try {
    const { type, has_oxygen, hasOxygen, has_ventilator, hasVentilator, available_24_7, area, search } =
      req.query;

    const oxygenFilter = parseBool(has_oxygen !== undefined ? has_oxygen : hasOxygen);
    const ventFilter = parseBool(has_ventilator !== undefined ? has_ventilator : hasVentilator);
    const availFilter = parseBool(available_24_7);

    if (oxygenFilter === null || ventFilter === null || availFilter === null) {
      return res.status(400).json({
        success: false,
        message: 'Boolean filters (has_oxygen, has_ventilator, available_24_7) must be "true" or "false".',
        disclaimer: config.medicalDisclaimer
      });
    }

    const ambulances = await AmbulanceModel.getAmbulances({
      type,
      hasOxygen: oxygenFilter,
      hasVentilator: ventFilter,
      available247: availFilter,
      area,
      search
    });

    return res.status(200).json({
      success: true,
      count: ambulances.length,
      national_emergency_hotline: config.emergencyHotline,
      ambulances,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get single ambulance fleet entry by ID
 * @route GET /api/ambulances/:id
 */
async function getAmbulanceById(req, res, next) {
  try {
    const ambulance = await AmbulanceModel.findAmbulanceById(req.params.id);
    if (!ambulance) {
      return res.status(404).json({
        success: false,
        message: `Ambulance service '${req.params.id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      national_emergency_hotline: config.emergencyHotline,
      ambulance,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listAmbulances,
  getAmbulanceById
};
