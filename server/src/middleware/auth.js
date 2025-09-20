const jwt = require('jsonwebtoken');
const { Employee } = require('../models');

module.exports = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No authentication token, access denied' });
    }

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    const employee = await Employee.findByPk(verified.id, {
      attributes: { exclude: ['password'] }
    });

    if (!employee) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = employee;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token verification failed, authorization denied' });
  }
};