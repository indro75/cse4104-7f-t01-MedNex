const HealthActivityModel = require('../models/healthActivityModel');
const authController = require('./authController');
const config = require('../config/env');

/**
 * Get authenticated user's chronological health activity timeline
 * @route GET /api/users/activities
 */
async function getActivities(req, res, next) {
  try {
    const { type } = req.query;
    const activities = await HealthActivityModel.getActivitiesByUser(req.user.id, { type });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Export authenticated user's health timeline in standardized JSON format (FR-41)
 * @route GET /api/users/activities/export
 */
async function exportActivities(req, res, next) {
  try {
    const activities = await HealthActivityModel.getActivitiesByUser(req.user.id);

    return res.status(200).json({
      platform: 'MedNex Healthcare Platform',
      exportTimestamp: new Date().toISOString(),
      patient: {
        id: req.user.id,
        name: req.user.name,
        blood_group: req.user.blood_group,
        allergies: req.user.allergies || [],
        chronic_conditions: req.user.chronic_conditions || []
      },
      totalRecords: activities.length,
      activities,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile: authController.getProfile,
  updateProfile: authController.updateProfile,
  getActivities,
  exportActivities
};
