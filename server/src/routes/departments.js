const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// All routes require authentication
router.use(auth);

// Routes accessible by all authenticated users
router.get('/', departmentController.getAllDepartments);
router.get('/:id', departmentController.getDepartmentById);

// Routes accessible by admin only
router.post('/', adminAuth, departmentController.createDepartment);
router.put('/:id', adminAuth, departmentController.updateDepartment);
router.delete('/:id', adminAuth, departmentController.deleteDepartment);

module.exports = router;