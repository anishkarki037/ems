const jwt = require('jsonwebtoken');
const { Employee } = require('../models');

module.exports = async (req, res, next) => {
  try {
    // Check if user is admin
    const employee = await Employee.findByPk(req.user.id);
    if (!employee || employee.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};