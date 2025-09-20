const express = require('express');
const cors = require('cors');
const { auth } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const departmentRoutes = require('./routes/departments');
const leaveRoutes = require('./routes/leaves');
const attendanceRoutes = require('./routes/attendance');
const holidayRoutes = require('./routes/holidays');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', auth, employeeRoutes);
app.use('/api/departments', auth, departmentRoutes);
app.use('/api/leaves', auth, leaveRoutes);
app.use('/api/attendance', auth, attendanceRoutes);
app.use('/api/holidays', auth, holidayRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

module.exports = app;