const jwt = require('jsonwebtoken');
const db = require('../models');

class AuthService {
  static generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET || 'your_jwt_secret_key_here_change_in_production',
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );
  }

  static async verifyToken(token) {
    try {
      return jwt.verify(
        token,
        process.env.JWT_SECRET || 'your_jwt_secret_key_here_change_in_production'
      );
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  static async registerUser(data) {
    try {
      const { name, email, password, role = 'consumer', phone, address } = data;

      const existingUser = await db.User.findOne({ where: { email } });
      if (existingUser) {
        throw new Error('Email already registered');
      }

      // Hash password before creating user
      const bcrypt = require('bcryptjs');
      const passwordHash = bcrypt.hashSync(password, 10);

      const user = await db.User.create({
        name,
        email,
        passwordHash,
        role,
        phone,
        address,
      });

      return user;
    } catch (error) {
      throw error;
    }
  }

  static async loginUser(email, password) {
    try {
      const user = await db.User.findOne({ where: { email } });
      if (!user) {
        throw new Error('Invalid credentials');
      }

      if (!user.validatePassword(password)) {
        throw new Error('Invalid credentials');
      }

      return user;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AuthService;
