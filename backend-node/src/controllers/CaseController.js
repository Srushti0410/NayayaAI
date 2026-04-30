const CaseSummaryService = require('../services/CaseSummaryService');
const ChatService = require('../services/ChatService');
const db = require('../models');

class CaseController {
  static async generateCaseSummary(req, res, next) {
    try {
      const { chatId } = req.body;
      const userId = req.user.id;

      if (!chatId) {
        return res.status(400).json({ error: 'chatId is required' });
      }

      // Fetch chat history
      const chat = await ChatService.getChatHistory(chatId);
      const user = await db.User.findByPk(userId);

      // Generate summary
      const summaryData = await CaseSummaryService.generateCaseSummary(
        chat.Messages,
        user
      );

      // Save to database
      const caseSummary = await db.CaseSummary.create({
        chatId: chat.id,
        clientDetails: summaryData.clientDetails,
        caseType: summaryData.caseType,
        factsOfCase: JSON.stringify(summaryData.factsOfCase),
        legalIssues: summaryData.legalIssues,
        actionsTaken: summaryData.actionsTaken,
        reliefSought: summaryData.reliefSought,
        urgencyLevel: summaryData.urgencyLevel === 'High' ? 'high' :
          summaryData.urgencyLevel === 'Medium' ? 'medium' : 'low',
        suggestedNextSteps: summaryData.suggestedNextSteps,
        formattedSummaryText: summaryData.formattedSummary,
      });

      // Update chat to mark summary as generated
      chat.summaryGenerated = true;
      await chat.save();

      // Log activity
      await db.ActivityLog.create({
        userId,
        caseId: caseSummary.id,
        action: 'case_summary_generated',
        description: `Case summary generated for case type: ${summaryData.caseType}`,
      });

      return res.status(201).json({
        message: 'Case summary generated successfully',
        caseSummary: {
          caseId: caseSummary.caseId,
          chatId: caseSummary.chatId,
          caseType: caseSummary.caseType,
          urgencyLevel: caseSummary.urgencyLevel,
          formattedSummary: summaryData.formattedSummary,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCaseSummary(req, res, next) {
    try {
      const { caseId } = req.params;

      const caseSummary = await db.CaseSummary.findOne({
        where: { caseId },
        include: [
          {
            model: db.Chat,
            attributes: ['chatId', 'title'],
          },
          {
            model: db.LawyerAssignment,
            include: [
              {
                model: db.Lawyer,
                include: [{ model: db.User, attributes: ['name', 'email', 'phone'] }],
              },
            ],
          },
        ],
      });

      if (!caseSummary) {
        return res.status(404).json({ error: 'Case not found' });
      }

      return res.json({ caseSummary });
    } catch (error) {
      next(error);
    }
  }

  static async getUserCases(req, res, next) {
    try {
      const userId = req.user.id;
      const { limit = 10, offset = 0 } = req.query;

      const cases = await db.CaseSummary.findAndCountAll({
        include: [
          {
            model: db.Chat,
            where: { userId },
            attributes: ['chatId'],
          },
          {
            model: db.LawyerAssignment,
            required: false,
            include: [
              {
                model: db.Lawyer,
                include: [{ model: db.User, attributes: ['name'] }],
              },
            ],
          },
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['id', 'DESC']],
      });

      return res.json({
        total: cases.count,
        cases: cases.rows.map(c => {
          const assignment = c.LawyerAssignments?.[0];
          return {
            caseId: c.caseId,
            chatId: c.Chat?.chatId || null,   // UUID used by chat API
            caseType: c.caseType,
            urgencyLevel: c.urgencyLevel,
            generatedAt: c.createdAt,
            assignmentStatus: assignment?.status || null,
            lawyerName: assignment?.Lawyer?.User?.name || null,
          };
        }),
      });
    } catch (error) {
      next(error);
    }
  }

  static async assignLawyer(req, res, next) {
    try {
      const { caseId, lawyerId, notes } = req.body;

      if (!caseId || !lawyerId) {
        return res.status(400).json({
          error: 'caseId and lawyerId are required',
        });
      }

      // Verify case exists
      const caseSummary = await db.CaseSummary.findOne({ where: { caseId } });
      if (!caseSummary) {
        return res.status(404).json({ error: 'Case not found' });
      }

      // Verify lawyer exists
      const lawyer = await db.Lawyer.findByPk(lawyerId);
      if (!lawyer) {
        return res.status(404).json({ error: 'Lawyer not found' });
      }

      // Check if already assigned
      const existing = await db.LawyerAssignment.findOne({
        where: { caseId: caseSummary.id, lawyerId },
      });

      if (existing && existing.status !== 'closed') {
        return res.status(400).json({
          error: 'Lawyer already assigned to this case',
        });
      }

      // Create assignment
      const assignment = await db.LawyerAssignment.create({
        caseId: caseSummary.id,
        lawyerId,
        status: 'assigned',
        notes,
      });

      // Update lawyer's total cases
      lawyer.totalCases += 1;
      await lawyer.save();

      // Log activity
      await db.ActivityLog.create({
        userId: req.user.id,
        caseId: caseSummary.id,
        action: 'lawyer_assigned',
        description: `Lawyer ${lawyer.id} assigned to case ${caseId}`,
      });

      return res.status(201).json({
        message: 'Lawyer assigned successfully',
        assignment: {
          assignmentId: assignment.assignmentId,
          caseId,
          lawyerId,
          status: assignment.status,
          assignedDate: assignment.assignedDate,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAssignmentStatus(req, res, next) {
    try {
      const { assignmentId } = req.params;
      const { status } = req.body;

      if (!['assigned', 'in_progress', 'closed'].includes(status)) {
        return res.status(400).json({
          error: 'Invalid status. Must be assigned, in_progress, or closed',
        });
      }

      const assignment = await db.LawyerAssignment.findOne({
        where: { assignmentId },
      });

      if (!assignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }

      assignment.status = status;
      if (status === 'closed') {
        assignment.closedDate = new Date();
      }
      await assignment.save();

      return res.json({
        message: 'Assignment status updated successfully',
        assignment: {
          assignmentId: assignment.assignmentId,
          status: assignment.status,
          closedDate: assignment.closedDate,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CaseController;
