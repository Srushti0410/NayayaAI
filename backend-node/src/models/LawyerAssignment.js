const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize, DataTypes) => {
  const LawyerAssignment = sequelize.define('LawyerAssignment', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    assignmentId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'assignment_id',
      defaultValue: () => uuidv4(),
    },
    caseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'case_id',
    },
    lawyerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'lawyer_id',
    },
    status: {
      type: DataTypes.ENUM('assigned', 'in_progress', 'closed'),
      defaultValue: 'assigned',
    },
    assignedDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'assigned_date',
    },
    closedDate: {
      type: DataTypes.DATE,
      field: 'closed_date',
    },
    notes: DataTypes.TEXT,
  }, {
    tableName: 'lawyer_assignments',
    timestamps: true,
    underscored: true,
    uniqueKeys: {
      unique_case_lawyer: {
        fields: ['caseId', 'lawyerId'],
      },
    },
  });

  LawyerAssignment.associate = (models) => {
    LawyerAssignment.belongsTo(models.CaseSummary, { foreignKey: 'caseId' });
    LawyerAssignment.belongsTo(models.Lawyer, { foreignKey: 'lawyerId' });
  };

  return LawyerAssignment;
};
