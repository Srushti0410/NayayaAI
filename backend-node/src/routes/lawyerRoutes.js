const express = require('express');
const LawyerController = require('../controllers/LawyerController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', LawyerController.getAllLawyers);
router.get('/profile/:lawyerId', LawyerController.getLawyerProfile);

// Protected routes (lawyer only)
router.use(authMiddleware);
router.post('/setup-profile', roleMiddleware('lawyer'), LawyerController.setupProfile);
router.get('/dashboard', roleMiddleware('lawyer'), LawyerController.getLawyerDashboard);
router.get('/cases', roleMiddleware('lawyer'), LawyerController.getAssignedCases);
router.get('/case/:caseId', roleMiddleware('lawyer'), LawyerController.getCaseDetails);
router.put('/case/assignment/:assignmentId/accept', roleMiddleware('lawyer'), LawyerController.acceptCase);

module.exports = router;
