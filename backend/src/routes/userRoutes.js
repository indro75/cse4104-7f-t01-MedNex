const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middlewares/authMiddleware');

const router = express.Router();

// All user endpoints require authenticated JWT session
router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.get('/activities', userController.getActivities);
router.get('/activities/export', userController.exportActivities);

module.exports = router;
