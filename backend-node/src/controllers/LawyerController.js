const db = require('../models');
const { Op } = require('sequelize');

class LawyerController {
  static async getAllLawyers(req, res, next) {
    try {
      const { specialization, limit = 10, offset = 0 } = req.query;

      const where = {};
      if (specialization) {
        where.specialization = specialization;
      }

      const lawyers = await db.Lawyer.findAndCountAll({
        where,
        include: [
          {
            model: db.User,
            attributes: ['id', 'name', 'email', 'phone'],
          },
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['avgRating', 'DESC']],
      });

      return res.json({
        total: lawyers.count,
        lawyers: lawyers.rows.map(lawyer => ({
          id: lawyer.id,
          specialization: lawyer.specialization,
          experienceYears: lawyer.experienceYears,
          hourlyRate: lawyer.hourlyRate,
          totalCases: lawyer.totalCases,
          avgRating: lawyer.avgRating,
          user: lawyer.User,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  static async getLawyerProfile(req, res, next) {
    try {
      const { lawyerId } = req.params;

      const lawyer = await db.Lawyer.findByPk(lawyerId, {
        include: [
          {
            model: db.User,
            attributes: ['id', 'name', 'email', 'phone', 'address'],
          },
        ],
      });

      if (!lawyer) {
        return res.status(404).json({ error: 'Lawyer not found' });
      }

      return res.json({ lawyer });
    } catch (error) {
      next(error);
    }
  }

  static async getLawyerDashboard(req, res, next) {
    try {
      const lawyerId = req.user.id;

      // Get lawyer info
      const lawyer = await db.Lawyer.findOne({
        where: { lawyerId },
      });

      if (!lawyer) {
        return res.status(403).json({ error: 'Only lawyers can access this endpoint' });
      }

      // Get assigned cases
      const assignments = await db.LawyerAssignment.findAll({
        where: { lawyerId: lawyer.id },
        include: [
          {
            model: db.CaseSummary,
          },
        ],
        order: [['assignedDate', 'DESC']],
      });

      return res.json({
        lawyer: {
          id: lawyer.id,
          specialization: lawyer.specialization,
          experienceYears: lawyer.experienceYears,
          totalCases: lawyer.totalCases,
          avgRating: lawyer.avgRating,
        },
        assignedCases: assignments.map(assignment => ({
          assignmentId: assignment.assignmentId,
          status: assignment.status,
          assignedDate: assignment.assignedDate,
          caseDetails: assignment.CaseSummary,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssignedCases(req, res, next) {
    try {
      const lawyerId = req.user.id;
      const { status, limit = 10, offset = 0 } = req.query;

      // Get lawyer
      const lawyer = await db.Lawyer.findOne({ where: { lawyerId } });

      if (!lawyer) {
        return res.status(403).json({ error: 'Only lawyers can access this endpoint' });
      }

      const where = { lawyerId: lawyer.id };
      if (status) {
        where.status = status;
      }

      const cases = await db.LawyerAssignment.findAndCountAll({
        where,
        include: [
          {
            model: db.CaseSummary,
            include: [
              {
                model: db.Chat,
                attributes: ['chatId'],
              },
            ],
          },
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['assignedDate', 'DESC']],
      });

      return res.json({
        total: cases.count,
        cases: cases.rows.map(assignment => ({
          assignmentId: assignment.assignmentId,
          status: assignment.status,
          assignedDate: assignment.assignedDate,
          closedDate: assignment.closedDate,
          caseSummary: assignment.CaseSummary ? {
            caseId: assignment.CaseSummary.caseId,
            chatId: assignment.CaseSummary.Chat?.chatId || null,
            caseType: assignment.CaseSummary.caseType,
            clientDetails: assignment.CaseSummary.clientDetails,
            urgencyLevel: assignment.CaseSummary.urgencyLevel,
          } : null,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCaseDetails(req, res, next) {
    try {
      const { caseId } = req.params;
      const lawyerId = req.user.id;

      // Verify lawyer
      const lawyer = await db.Lawyer.findOne({ where: { lawyerId } });
      if (!lawyer) {
        return res.status(403).json({ error: 'Only lawyers can access this endpoint' });
      }

      const caseSummary = await db.CaseSummary.findOne({
        where: { caseId },
        include: [
          {
            model: db.Chat,
            include: [
              {
                model: db.Message,
                attributes: ['messageId', 'sender', 'messageText', 'createdAt'],
              },
              {
                model: db.User,
                attributes: ['name', 'email', 'phone'],
              },
            ],
          },
          {
            model: db.LawyerAssignment,
            where: { lawyerId: lawyer.id },
          },
        ],
      });

      if (!caseSummary) {
        return res.status(404).json({ error: 'Case not found or not assigned to you' });
      }

      return res.json({
        caseSummary: {
          caseId: caseSummary.caseId,
          chatId: caseSummary.Chat?.chatId,
          caseType: caseSummary.caseType,
          clientDetails: caseSummary.clientDetails,
          factsOfCase: caseSummary.factsOfCase,
          legalIssues: caseSummary.legalIssues,
          actionsTaken: caseSummary.actionsTaken,
          reliefSought: caseSummary.reliefSought,
          urgencyLevel: caseSummary.urgencyLevel,
          suggestedNextSteps: caseSummary.suggestedNextSteps,
          formattedSummaryText: caseSummary.formattedSummaryText,
          assignmentId: caseSummary.LawyerAssignments?.[0]?.assignmentId,
          assignmentStatus: caseSummary.LawyerAssignments?.[0]?.status,
          chatHistory: caseSummary.Chat.Messages,
          clientInfo: caseSummary.Chat.User,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async setupProfile(req, res, next) {
    try {
      const userId = req.user.id;
      const { specialization, experienceYears, barLicense, hourlyRate, bio } = req.body;

      if (!specialization || !barLicense) {
        return res.status(400).json({ error: 'specialization and barLicense are required' });
      }

      // Check if profile already exists
      const existing = await db.Lawyer.findOne({ where: { lawyerId: userId } });
      if (existing) {
        // Update existing profile
        existing.specialization = specialization;
        existing.experienceYears = experienceYears || existing.experienceYears;
        existing.barLicense = barLicense;
        existing.hourlyRate = hourlyRate || existing.hourlyRate;
        existing.bio = bio || existing.bio;
        await existing.save();
        return res.json({ message: 'Profile updated', lawyer: existing });
      }

      const lawyer = await db.Lawyer.create({
        lawyerId: userId,
        specialization,
        experienceYears: experienceYears || 0,
        barLicense,
        hourlyRate: hourlyRate || 0,
        bio: bio || '',
      });

      return res.status(201).json({ message: 'Lawyer profile created', lawyer });
    } catch (error) {
      next(error);
    }
  }

  static async acceptCase(req, res, next) {
    try {
      const { assignmentId } = req.params;
      const lawyerId = req.user.id;

      const lawyer = await db.Lawyer.findOne({ where: { lawyerId } });
      if (!lawyer) {
        return res.status(403).json({ error: 'Only lawyers can accept cases' });
      }

      const assignment = await db.LawyerAssignment.findOne({
        where: { assignmentId, lawyerId: lawyer.id },
      });

      if (!assignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }

      assignment.status = 'in_progress';
      await assignment.save();

      return res.json({ message: 'Case accepted', assignmentId, status: 'in_progress' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = LawyerController;
