module.exports = (sequelize, DataTypes) => {
  const Attendance = sequelize.define('Attendance', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    checkIn: {
      type: DataTypes.TIME
    },
    checkOut: {
      type: DataTypes.TIME
    },
    status: {
      type: DataTypes.ENUM('present', 'absent', 'half-day', 'late'),
      allowNull: false
    },
    notes: {
      type: DataTypes.TEXT
    }
  }, {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['EmployeeId', 'date']
      }
    ]
  });

  return Attendance;
};