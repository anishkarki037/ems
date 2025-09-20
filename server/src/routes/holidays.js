const express = require('express');
const router = express.Router();
const holidayController = require('../controllers/holidayController');
const { adminAuth } = require('../middleware/auth');

// Public routes (accessible to all authenticated users)
router.get('/', holidayController.getAllHolidays);
router.get('/range', holidayController.getHolidaysByDateRange);

// Admin-only routes
router.post('/', adminAuth, holidayController.createHoliday);
router.put('/:id', adminAuth, holidayController.updateHoliday);
router.delete('/:id', adminAuth, holidayController.deleteHoliday);

module.exports = router;