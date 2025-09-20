const { Leave, Employee } = require('../models');
const { Op } = require('sequelize');

// Submit leave application
exports.submitLeave = async (req, res) => {
  try {
    const { type, startDate, endDate, reason } = req.body;
    const employeeId = req.user.id;

    // Check for overlapping leave applications
    const overlappingLeave = await Leave.findOne({
      where: {
        EmployeeId: employeeId,
        status: {
          [Op.or]: ['pending', 'approved']
        },
        [Op.or]: [
          { startDate: { [Op.between]: [startDate, endDate] } },
          { endDate: { [Op.between]: [startDate, endDate] } }
        ]
      }
    });

    if (overlappingLeave) {
      return res.status(400).json({
        message: 'You already have a leave application for these dates'
      });
    }

    const leave = await Leave.create({
      EmployeeId: employeeId,
      type,
      startDate,
      endDate,
      reason,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get leave applications (for both employees and admins)
exports.getLeaveApplications = async (req, res) => {
  try {
    const { status } = req.query;
    let whereClause = {};

    // If the user is not an admin, only fetch their own leaves
    if (req.user.role !== 'admin') {
      whereClause.EmployeeId = req.user.id;
    }

    if (status) {
      whereClause.status = status;
    }

    const leaves = await Leave.findAll({
      where: whereClause,
      include: [{
        model: Employee,
        attributes: ['firstName', 'lastName']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(leaves);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update leave application status (admin only)
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comments } = req.body;

    const leave = await Leave.findByPk(id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    await leave.update({
      status,
      comments: comments || null, // Allow optional comments
      approvedBy: req.user.id,
      approvalDate: new Date()
    });

    const updatedLeave = await Leave.findByPk(id, {
        include: [{
            model: Employee,
            attributes: ['firstName', 'lastName']
        }]
    });


    res.json({
      message: 'Leave application status updated successfully',
      leave: updatedLeave
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Cancel leave application (employee only)
exports.cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;

    const leave = await Leave.findOne({
      where: {
        id,
        EmployeeId: req.user.id,
        status: 'pending'
      }
    });

    if (!leave) {
      return res.status(404).json({
        message: 'Leave application not found or cannot be cancelled'
      });
    }

    await leave.destroy();

    res.json({ message: 'Leave application cancelled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
