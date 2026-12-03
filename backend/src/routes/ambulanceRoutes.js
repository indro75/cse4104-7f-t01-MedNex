const express = require('express');
const ambulanceController = require('../controllers/ambulanceController');

const router = express.Router();

router.get('/', ambulanceController.listAmbulances);
router.get('/:id', ambulanceController.getAmbulanceById);

module.exports = router;
