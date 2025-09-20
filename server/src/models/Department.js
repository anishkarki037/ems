module.exports = (sequelize, DataTypes) => {
  const Department = sequelize.define('Department', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT
    },
    managerId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'Employees',
        key: 'id'
      }
    }
  }, {
    timestamps: true
  });

  return Department;
};