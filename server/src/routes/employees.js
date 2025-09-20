const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// All routes require authentication
router.use(auth);

// Routes accessible by all authenticated users
router.get('/basic', employeeController.getBasicEmployeeList);

// Routes accessible by admin only
router.post('/', adminAuth, employeeController.createEmployee);
router.get('/', adminAuth, employeeController.getAllEmployees);
router.delete('/:id', adminAuth, employeeController.deleteEmployee);

// Routes accessible by both admin and the employee themselves
router.get('/:id', employeeController.getEmployeeById);
router.put('/:id', employeeController.updateEmployee);

module.exports = router;