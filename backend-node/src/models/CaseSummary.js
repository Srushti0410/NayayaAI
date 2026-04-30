const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize, DataTypes) => {
  const CaseSummary = sequelize.define('CaseSummary', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    caseId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'case_id',
      defaultValue: () => uuidv4(),
    },
    chatId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'chat_id',
    },
    clientDetails: {
      type: DataTypes.JSON,
      field: 'client_details',
    },
    caseType: {
      type: DataTypes.STRING(100),
      field: 'case_type',
    },
    factsOfCase: {
      type: DataTypes.TEXT('long'),
      field: 'facts_of_case',
    },
    legalIssues: {
      type: DataTypes.JSON,
      field: 'legal_issues',
    },
    actionsTaken: {
      type: DataTypes.TEXT('long'),
      field: 'actions_taken',
    },
    reliefSought: {
      type: DataTypes.TEXT('long'),
      field: 'relief_sought',
    },
    urgencyLevel: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium',
      field: 'urgency_level',
    },
    suggestedNextSteps: {
      type: DataTypes.JSON,
      field: 'suggested_next_steps',
    },
    formattedSummaryText: {
      type: DataTypes.TEXT('long'),
      field: 'formatted_summary_text',
      allowNull: true,
    },
  }, {
    tableName: 'case_summaries',
    timestamps: true,
    createdAt: 'generated_at',
    underscored: true,
  });

  CaseSummary.associate = (models) => {
    CaseSummary.belongsTo(models.Chat, { foreignKey: 'chatId' });
    CaseSummary.hasMany(models.LawyerAssignment, { foreignKey: 'caseId' });
    CaseSummary.hasMany(models.ActivityLog, { foreignKey: 'caseId' });
  };

  return CaseSummary;
};
