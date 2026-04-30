const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize, DataTypes) => {
  const Chat = sequelize.define('Chat', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    chatId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'chat_id',
      defaultValue: () => uuidv4(),
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    title: DataTypes.STRING(255),
    summaryGenerated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'summary_generated',
    },
  }, {
    tableName: 'chats',
    timestamps: true,
    underscored: true,
  });

  Chat.associate = (models) => {
    Chat.belongsTo(models.User, { foreignKey: 'userId' });
    Chat.hasMany(models.Message, { foreignKey: 'chatId' });
    Chat.hasOne(models.CaseSummary, { foreignKey: 'chatId' });
  };

  return Chat;
};
