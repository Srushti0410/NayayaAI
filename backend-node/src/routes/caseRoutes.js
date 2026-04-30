const express = require('express');
const CaseController = require('../controllers/CaseController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// All case routes require authentication
router.use(authMiddleware);

// Consumer routes
router.post('/generate-summary', CaseController.generateCaseSummary);
router.get('/:caseId', CaseController.getCaseSummary);
router.get('/', CaseController.getUserCases);

// Lawyer assignment (admin or consumer with case)
router.post('/assign-lawyer', CaseController.assignLawyer);
router.put('/assignment/:assignmentId/status', CaseController.updateAssignmentStatus);

module.exports = router;
