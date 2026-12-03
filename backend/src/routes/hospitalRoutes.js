const express = require('express');
const hospitalController = require('../controllers/hospitalController');

const router = express.Router();

router.get('/', hospitalController.listHospitals);
router.get('/emergency', hospitalController.listEmergencyHospitals);
router.get('/:id', hospitalController.getHospitalById);

module.exports = router;
