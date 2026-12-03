const HospitalModel = require('../models/hospitalModel');
const config = require('../config/env');

/**
 * Parse optional boolean query params safely
 */
function parseBooleanQuery(value) {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true || value === '1') return true;
  if (value === 'false' || value === false || value === '0') return false;
  return null;
}

/**
 * List & filter Khulna regional hospitals
 * @route GET /api/hospitals
 */
async function listHospitals(req, res, next) {
  try {
    const { area, has_icu, hasIcu, has_emergency_ward, hasEmergencyWard, type, search } = req.query;

    const icuFilter = parseBooleanQuery(has_icu !== undefined ? has_icu : hasIcu);
    const erFilter = parseBooleanQuery(
      has_emergency_ward !== undefined ? has_emergency_ward : hasEmergencyWard
    );

    if (icuFilter === null || erFilter === null) {
      return res.status(400).json({
        success: false,
        message: 'Boolean filters (has_icu, has_emergency_ward) must be "true" or "false".',
        disclaimer: config.medicalDisclaimer
      });
    }

    const hospitals = await HospitalModel.getHospitals({
      area,
      hasIcu: icuFilter,
      hasEmergencyWard: erFilter,
      type,
      search
    });

    return res.status(200).json({
      success: true,
      count: hospitals.length,
      emergency_hotline: config.emergencyHotline,
      hospitals,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List 24/7 Emergency Departments & ICU-equipped hospitals in Khulna
 * @route GET /api/hospitals/emergency
 */
async function listEmergencyHospitals(req, res, next) {
  try {
    const hospitals = await HospitalModel.getEmergencyFacilities();
    return res.status(200).json({
      success: true,
      count: hospitals.length,
      emergency_hotline: config.emergencyHotline,
      hospitals,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get detailed hospital facility record by ID
 * @route GET /api/hospitals/:id
 */
async function getHospitalById(req, res, next) {
  try {
    const hospital = await HospitalModel.findHospitalById(req.params.id);
    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: `Hospital with ID '${req.params.id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      hospital,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listHospitals,
  listEmergencyHospitals,
  getHospitalById
};
