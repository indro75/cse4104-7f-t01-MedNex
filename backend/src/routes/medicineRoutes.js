const express = require('express');
const medicineController = require('../controllers/medicineController');

const router = express.Router();

router.get('/', medicineController.searchMedicines);
router.get('/search', medicineController.searchMedicines);
router.post('/interact', medicineController.checkDrugInteraction);
router.get('/:id', medicineController.getMedicineById);

module.exports = router;
