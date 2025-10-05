// 主路由模块
import express from 'express';

// 创建路由实例
const router = express.Router();

// 测试路由
router.get('/', (req, res) => {
  res.json({
    message: '服务器运行正常!',
    hasApiKey: !!process.env.OPENAI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// 导出路由
export default router;