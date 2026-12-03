const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// All appointment endpoints require authenticated JWT session
router.use(authenticate);

// Patient booking & serial retrieval
router.post('/', appointmentController.bookAppointment);
router.get('/my', appointmentController.getMyAppointments);

// Doctor / Admin chamber serial queue management (UC-12)
router.get('/doctor/:doctorId', authorize('doctor', 'admin'), appointmentController.getDoctorQueue);

// Individual reservation operations (owner or admin)
router.get('/:id', appointmentController.getAppointmentById);
router.patch('/:id/cancel', appointmentController.cancelAppointment);
router.delete('/:id', appointmentController.cancelAppointment);

module.exports = router;
