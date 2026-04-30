const ChatService = require('../services/ChatService');
const db = require('../models');

class ChatController {
  static async startNewChat(req, res, next) {
    try {
      const { title } = req.body;
      const userId = req.user.id;

      const chat = await ChatService.startNewChat(userId, title);

      return res.status(201).json({
        message: 'Chat started successfully',
        chat: {
          id: chat.id,
          chatId: chat.chatId,
          title: chat.title,
          createdAt: chat.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async addMessage(req, res, next) {
    try {
      const { chatId, sender, messageText } = req.body;

      if (!chatId || !sender || !messageText) {
        return res.status(400).json({
          error: 'chatId, sender, and messageText are required',
        });
      }

      if (!['user', 'ai', 'lawyer'].includes(sender)) {
        return res.status(400).json({
          error: 'sender must be "user", "ai", or "lawyer"',
        });
      }

      const message = await ChatService.addMessage(chatId, sender, messageText);

      return res.status(201).json({
        message: 'Message added successfully',
        data: {
          messageId: message.messageId,
          sender: message.sender,
          messageText: message.messageText,
          createdAt: message.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getChatHistory(req, res, next) {
    try {
      const { chatId } = req.params;

      const chat = await ChatService.getChatHistory(chatId);

      return res.json({
        chat: {
          id: chat.id,
          chatId: chat.chatId,
          title: chat.title,
          messages: chat.Messages.map(msg => ({
            messageId: msg.messageId,
            sender: msg.sender,
            messageText: msg.messageText,
            createdAt: msg.createdAt,
          })),
        },
      });
    } catch (error) {
      return res.status(404).json({ error: error.message });
    }
  }

  static async getUserChats(req, res, next) {
    try {
      const userId = req.user.id;
      const { limit = 10, offset = 0 } = req.query;

      const chats = await ChatService.getUserChats(userId, parseInt(limit), parseInt(offset));

      return res.json({
        total: chats.count,
        chats: chats.rows.map(chat => ({
          id: chat.id,
          chatId: chat.chatId,
          title: chat.title,
          messageCount: chat.Messages.length,
          lastMessageAt: chat.Messages[0]?.createdAt || chat.createdAt,
          createdAt: chat.createdAt,
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateChatTitle(req, res, next) {
    try {
      const { chatId } = req.params;
      const { title } = req.body;

      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const chat = await ChatService.updateChatTitle(chatId, title);

      return res.json({
        message: 'Chat title updated successfully',
        chat: {
          chatId: chat.chatId,
          title: chat.title,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ChatController;
