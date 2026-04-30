const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize, DataTypes) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    messageId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'message_id',
      defaultValue: () => uuidv4(),
    },
    chatId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'chat_id',
    },
    sender: {
      type: DataTypes.ENUM('user', 'ai', 'lawyer'),
      allowNull: false,
    },
    messageText: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      field: 'message_text',
    },
  }, {
    tableName: 'messages',
    timestamps: true,
    underscored: true,
  });

  Message.associate = (models) => {
    Message.belongsTo(models.Chat, { foreignKey: 'chatId' });
  };

  return Message;
};
