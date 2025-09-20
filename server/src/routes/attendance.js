const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// All routes require authentication
router.use(auth);

// Routes for all employees
router.post('/check-in', attendanceController.checkIn);
router.post('/check-out', attendanceController.checkOut);
router.get('/records', attendanceController.getAttendanceRecords);

// Routes for admin only
router.put('/:id', adminAuth, attendanceController.updateAttendance);

module.exports = router;