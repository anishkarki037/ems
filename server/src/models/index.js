const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  logging: false, // Set to console.log to see SQL queries
});

const db = {
  sequelize,
  Sequelize,
  Employee: require('./Employee')(sequelize, Sequelize),
  Department: require('./Department')(sequelize, Sequelize),
  Attendance: require('./Attendance')(sequelize, Sequelize),
  Leave: require('./Leave')(sequelize, Sequelize),
};

// Define relationships
db.Department.hasMany(db.Employee);
db.Employee.belongsTo(db.Department);

// Add manager relationship for Department
db.Department.belongsTo(db.Employee, {
  foreignKey: 'managerId',
  as: 'manager'
});

db.Employee.hasMany(db.Attendance);
db.Attendance.belongsTo(db.Employee);

db.Employee.hasMany(db.Leave);
db.Leave.belongsTo(db.Employee);

// Add approver relationship for Leave
db.Employee.hasMany(db.Leave, { 
  foreignKey: 'approvedBy',
  as: 'approvedLeaves' 
});
db.Leave.belongsTo(db.Employee, { 
  foreignKey: 'approvedBy',
  as: 'approver' 
});

module.exports = db;