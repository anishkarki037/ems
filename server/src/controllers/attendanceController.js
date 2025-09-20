const { Attendance, Employee } = require('../models');
const { Op } = require('sequelize');

// Record check-in
exports.checkIn = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Check if already checked in
    const existingAttendance = await Attendance.findOne({
      where: {
        EmployeeId: req.user.id,
        date: today
      }
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const now = new Date();
    const attendance = await Attendance.create({
      EmployeeId: req.user.id,
      date: today,
      checkIn: now,
      status: now.getHours() >= 9 ? 'late' : 'present'
    });

    res.status(201).json({
      message: 'Check-in recorded successfully',
      attendance
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Record check-out
exports.checkOut = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const attendance = await Attendance.findOne({
      where: {
        EmployeeId: req.user.id,
        date: today
      }
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No check-in record found for today' });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    attendance.checkOut = new Date();
    await attendance.save();

    res.json({
      message: 'Check-out recorded successfully',
      attendance
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get attendance records for a date range
exports.getAttendanceRecords = async (req, res) => {
  try {
    const { startDate, endDate, employeeId } = req.query;
    const queryEmployeeId = employeeId || req.user.id;

    // Check if user has permission to view other employees' attendance
    if (queryEmployeeId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const records = await Attendance.findAll({
      where: {
        EmployeeId: queryEmployeeId,
        date: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Employee,
        attributes: ['firstName', 'lastName']
      }],
      order: [['date', 'DESC']]
    });

    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update attendance record (admin only)
exports.updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const attendance = await Attendance.findByPk(id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    await attendance.update({
      status,
      notes
    });

    res.json({
      message: 'Attendance record updated successfully',
      attendance
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};