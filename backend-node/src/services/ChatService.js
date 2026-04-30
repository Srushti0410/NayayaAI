const db = require('../models');
const { Op } = require('sequelize');

class ChatService {
  static async startNewChat(userId, title = null) {
    try {
      const chat = await db.Chat.create({
        userId,
        title: title || `Chat ${new Date().toLocaleDateString()}`,
      });

      return chat;
    } catch (error) {
      throw new Error(`Failed to start chat: ${error.message}`);
    }
  }

  static async addMessage(chatId, sender, messageText) {
    try {
      const chat = await db.Chat.findOne({ where: { chatId } });
      if (!chat) {
        throw new Error('Chat not found');
      }

      const message = await db.Message.create({
        chatId: chat.id,
        sender,
        messageText,
      });

      return message;
    } catch (error) {
      throw new Error(`Failed to add message: ${error.message}`);
    }
  }

  static async getChatHistory(chatId) {
    try {
      const chat = await db.Chat.findOne({
        where: { chatId },
        include: [
          {
            model: db.Message,
            attributes: ['id', 'messageId', 'sender', 'messageText', 'createdAt'],
          },
        ],
      });

      if (!chat) {
        throw new Error('Chat not found');
      }

      return chat;
    } catch (error) {
      throw new Error(`Failed to fetch chat history: ${error.message}`);
    }
  }

  static async getUserChats(userId, limit = 10, offset = 0) {
    try {
      const chats = await db.Chat.findAndCountAll({
        where: { userId },
        include: [
          {
            model: db.Message,
            attributes: ['id', 'sender', 'createdAt'],
          },
        ],
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      return chats;
    } catch (error) {
      throw new Error(`Failed to fetch user chats: ${error.message}`);
    }
  }

  static async updateChatTitle(chatId, title) {
    try {
      const chat = await db.Chat.findOne({ where: { chatId } });
      if (!chat) {
        throw new Error('Chat not found');
      }

      chat.title = title;
      await chat.save();

      return chat;
    } catch (error) {
      throw new Error(`Failed to update chat: ${error.message}`);
    }
  }
}

module.exports = ChatService;
