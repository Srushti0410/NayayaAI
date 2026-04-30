module.exports = (sequelize, DataTypes) => {
  const Lawyer = sequelize.define('Lawyer', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    lawyerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'lawyer_id',
    },
    specialization: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    experienceYears: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'experience_years',
    },
    barLicense: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      field: 'bar_license',
    },
    hourlyRate: {
      type: DataTypes.DECIMAL(10, 2),
      field: 'hourly_rate',
    },
    totalCases: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_cases',
    },
    avgRating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 5.00,
      field: 'avg_rating',
    },
    bio: DataTypes.TEXT,
  }, {
    tableName: 'lawyers',
    timestamps: true,
    underscored: true,
  });

  Lawyer.associate = (models) => {
    Lawyer.belongsTo(models.User, { foreignKey: 'lawyerId' });
    Lawyer.hasMany(models.LawyerAssignment, { foreignKey: 'lawyerId' });
  };

  return Lawyer;
};
