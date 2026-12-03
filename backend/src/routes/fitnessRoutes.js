const express = require('express');
const fitnessController = require('../controllers/fitnessController');
const { authenticate, optionalAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

// BMI computation supports guest calculation; logs persistently when authenticated
router.post('/bmi', optionalAuth, fitnessController.calculateAndLogBmi);

// Historical BMI logs require authenticated patient
router.get('/bmi-history', authenticate, fitnessController.getBmiHistory);

module.exports = router;
