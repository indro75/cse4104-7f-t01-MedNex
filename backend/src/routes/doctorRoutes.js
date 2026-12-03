const express = require('express');
const doctorController = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public doctor directory & metadata discovery
router.get('/', doctorController.listDoctors);
router.get('/specialties', doctorController.listSpecialties);
router.get('/areas', doctorController.listAreas);
router.get('/:id', doctorController.getDoctorById);

// Admin-authorized BMDC registry management (UC-14)
router.post('/', authenticate, authorize('admin'), doctorController.createDoctor);
router.patch('/:id/verify', authenticate, authorize('admin'), doctorController.verifyDoctor);

module.exports = router;
