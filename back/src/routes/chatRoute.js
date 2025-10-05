// AI 聊天路由模块
import express from 'express';
import { streamChatCompletion } from '../services/openaiService.js';

// 创建路由实例
const router = express.Router();

/**
 * AI 聊天路由 - 流式响应
 * @route POST /api/chat
 * @param {Object} req - Express 请求对象
 * @param {Object} res - Express 响应对象
 */
router.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    await streamChatCompletion(messages, res);
  } catch (error) {
    console.error('Error in chat route:', error);
    res.status(500).json({
      error: error.message || 'Failed to process chat request'
    });
  }
});

// 导出路由
export default router;