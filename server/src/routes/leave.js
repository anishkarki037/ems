const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// All routes require authentication
router.use(auth);

// Routes for all employees
router.post('/', leaveController.submitLeave);
router.get('/', leaveController.getLeaveApplications);
router.delete('/:id', leaveController.cancelLeave);

// Routes for admin only
router.put('/:id/status', adminAuth, leaveController.updateLeaveStatus);

module.exports = router;