const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'password_hash',
    },
    role: {
      type: DataTypes.ENUM('consumer', 'lawyer'),
      allowNull: false,
      defaultValue: 'consumer',
    },
    phone: DataTypes.STRING(20),
    address: DataTypes.TEXT,
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
  });

  User.prototype.setPassword = function (password) {
    this.passwordHash = bcrypt.hashSync(password, 10);
  };

  User.prototype.validatePassword = function (password) {
    return bcrypt.compareSync(password, this.passwordHash);
  };

  User.associate = (models) => {
    User.hasOne(models.Lawyer, { foreignKey: 'lawyerId' });
    User.hasMany(models.Chat, { foreignKey: 'userId' });
    User.hasMany(models.ActivityLog, { foreignKey: 'userId' });
  };

  return User;
};
