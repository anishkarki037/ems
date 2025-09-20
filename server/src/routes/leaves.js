const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { auth, adminAuth } = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Employee routes
router.post('/', leaveController.submitLeave);
router.get('/my-leaves', leaveController.getMyLeaves);
router.delete('/:id', leaveController.cancelLeave);

// Admin routes
router.get('/', adminAuth, leaveController.getAllLeaves);
router.put('/:id/status', adminAuth, leaveController.updateLeaveStatus);
router.get('/pending', adminAuth, leaveController.getPendingLeaves);

module.exports = router;