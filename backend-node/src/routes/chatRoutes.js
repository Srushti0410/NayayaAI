const express = require('express');
const ChatController = require('../controllers/ChatController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// All chat routes require authentication
router.use(authMiddleware);

router.post('/start', ChatController.startNewChat);
router.post('/message', ChatController.addMessage);
router.get('/:chatId', ChatController.getChatHistory);
router.get('/', ChatController.getUserChats);
router.put('/:chatId/title', ChatController.updateChatTitle);

module.exports = router;
