const { Department, Employee } = require('../models');

// Get all departments
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.findAll({
      include: [{
        model: Employee,
        as: 'manager',
        attributes: ['id', 'firstName', 'lastName']
      }]
    });
    res.json(departments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get department by ID
exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id, {
      include: [{
        model: Employee,
        attributes: ['id', 'firstName', 'lastName', 'email', 'position']
      }]
    });
    
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    
    res.json(department);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create department
exports.createDepartment = async (req, res) => {
  try {
    const { name, description, managerId } = req.body;

    // Check if department name already exists
    const existingDepartment = await Department.findOne({ where: { name } });
    if (existingDepartment) {
      return res.status(400).json({ message: 'Department already exists' });
    }

    // Check if manager exists
    if (managerId) {
      const manager = await Employee.findByPk(managerId);
      if (!manager) {
        return res.status(400).json({ message: 'Manager not found' });
      }
    }

    const department = await Department.create({
      name,
      description,
      managerId
    });

    res.status(201).json({
      message: 'Department created successfully',
      department
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update department
exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const { name, description, managerId } = req.body;

    // Check if new manager exists
    if (managerId) {
      const manager = await Employee.findByPk(managerId);
      if (!manager) {
        return res.status(400).json({ message: 'Manager not found' });
      }
    }

    await department.update({
      name,
      description,
      managerId
    });

    res.json({
      message: 'Department updated successfully',
      department
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete department
exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check if department has employees
    const employeeCount = await Employee.count({ where: { departmentId: req.params.id } });
    if (employeeCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete department with assigned employees' 
      });
    }

    await department.destroy();
    res.json({ message: 'Department deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};