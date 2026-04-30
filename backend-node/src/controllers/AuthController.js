const AuthService = require('../services/AuthService');
const db = require('../models');

class AuthController {
  static async register(req, res, next) {
    try {
      const { name, email, password, role, phone, address } = req.body;

      // Validate input
      if (!name || !email || !password) {
        return res.status(400).json({
          error: 'Name, email, and password are required',
        });
      }

      const user = await AuthService.registerUser({
        name,
        email,
        password,
        role,
        phone,
        address,
      });

      const token = AuthService.generateToken(user);

      return res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: 'Email and password are required',
        });
      }

      const user = await AuthService.loginUser(email, password);
      const token = AuthService.generateToken(user);

      return res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      return res.status(401).json({ error: error.message });
    }
  }

  static async getCurrentUser(req, res, next) {
    try {
      const user = await db.User.findByPk(req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { name, phone, address } = req.body;
      const user = await db.User.findByPk(req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (name) user.name = name;
      if (phone) user.phone = phone;
      if (address) user.address = address;

      await user.save();

      return res.json({
        message: 'Profile updated successfully',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
