const { Employee, Department } = require('../models');
const bcrypt = require('bcryptjs');

const employeeController = {
  getBasicEmployeeList: async (req, res) => {
    try {
      const employees = await Employee.findAll({
        attributes: ['id', 'firstName', 'lastName', 'email'], // Only return non-sensitive data
        order: [['firstName', 'ASC']]
      });
      res.json(employees);
    } catch (error) {
      console.error('Error fetching basic employee list:', error);
      res.status(500).json({ message: 'Error fetching employee list' });
    }
  },

  getAllEmployees: async (req, res) => {
    try {
      const employees = await Employee.findAll({
        attributes: { exclude: ['password'] },
        include: [{ model: Department }]
      });
      res.json(employees);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  },

  getEmployeeById: async (req, res) => {
    try {
      const employee = await Employee.findByPk(req.params.id, {
        attributes: { exclude: ['password'] },
        include: [{ model: Department }]
      });
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      res.json(employee);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  },

  createEmployee: async (req, res) => {
    try {
      const { password, ...employeeData } = req.body;
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const employee = await Employee.create({
        ...employeeData,
        password: hashedPassword
      });

      res.status(201).json({
        message: 'Employee created successfully',
        employee: {
          ...employee.toJSON(),
          password: undefined
        }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  },

  updateEmployee: async (req, res) => {
    try {
      const employee = await Employee.findByPk(req.params.id);
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }

      const { password, ...updateData } = req.body;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(password, salt);
      }

      await employee.update(updateData);
      
      res.json({
        message: 'Employee updated successfully',
        employee: {
          ...employee.toJSON(),
          password: undefined
        }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  },

  deleteEmployee: async (req, res) => {
    try {
      const employee = await Employee.findByPk(req.params.id);
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }

      await employee.destroy();
      res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
};

module.exports = employeeController;