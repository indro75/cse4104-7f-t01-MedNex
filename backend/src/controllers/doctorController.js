const DoctorModel = require('../models/doctorModel');
const { validateDoctorInput } = require('../utils/medicalValidators');
const config = require('../config/env');

/**
 * Search and filter verified Khulna doctors directory
 * @route GET /api/doctors
 */
async function listDoctors(req, res, next) {
  try {
    const { specialty, area, max_fee, maxFee, search, verified } = req.query;
    const feeLimit = max_fee !== undefined ? max_fee : maxFee;

    if (feeLimit !== undefined && feeLimit !== '') {
      const numericFee = Number(feeLimit);
      if (Number.isNaN(numericFee) || numericFee < 0) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter max_fee must be a valid non-negative number.',
          disclaimer: config.medicalDisclaimer
        });
      }
    }

    const verifiedOnly = verified === 'true' || verified === true;

    const doctors = await DoctorModel.getDoctors({
      specialty,
      area,
      maxFee: feeLimit ? Number(feeLimit) : undefined,
      search,
      verifiedOnly
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      filters: {
        specialty: specialty || null,
        area: area || null,
        max_fee: feeLimit ? Number(feeLimit) : null,
        search: search || null
      },
      doctors,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List all available clinical specialties in Khulna registry
 * @route GET /api/doctors/specialties
 */
async function listSpecialties(req, res, next) {
  try {
    const specialties = await DoctorModel.getAllSpecialties();
    return res.status(200).json({
      success: true,
      count: specialties.length,
      specialties,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List all Khulna metropolitan areas covered by doctor chambers
 * @route GET /api/doctors/areas
 */
async function listAreas(req, res, next) {
  try {
    const areas = await DoctorModel.getAllAreas();
    return res.status(200).json({
      success: true,
      count: areas.length,
      areas,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get single doctor profile by ID or BMDC registration number
 * @route GET /api/doctors/:id
 */
async function getDoctorById(req, res, next) {
  try {
    const { id } = req.params;
    let doctor = await DoctorModel.findDoctorById(id);

    if (!doctor) {
      doctor = await DoctorModel.findDoctorByBmdc(id);
    }

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: `Doctor with identifier '${id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      doctor,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Register a new verified doctor into Khulna registry (Admin only - UC-14)
 * @route POST /api/doctors
 */
async function createDoctor(req, res, next) {
  try {
    const { isValid, errors } = validateDoctorInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Doctor validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const doctor = await DoctorModel.createDoctor(req.body);
    return res.status(201).json({
      success: true,
      message: 'Verified doctor record added to Khulna registry.',
      doctor,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Update doctor BMDC verification status (Admin only - UC-14)
 * @route PATCH /api/doctors/:id/verify
 */
async function verifyDoctor(req, res, next) {
  try {
    const { id } = req.params;
    const verified = req.body && req.body.verified !== undefined ? Boolean(req.body.verified) : true;

    const updated = await DoctorModel.updateVerificationStatus(id, verified);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Doctor with ID '${id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      message: `Doctor verification status updated to ${updated.verified}.`,
      doctor: updated,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listDoctors,
  listSpecialties,
  listAreas,
  getDoctorById,
  createDoctor,
  verifyDoctor
};
