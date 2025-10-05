// 服务器初始化模块
import express from 'express';
import { config } from '../config/index.js';
import { errorHandler, notFoundHandler } from './errorHandler.js';
import mainRouter from '../routes/index.js';
import chatRouter from '../routes/chatRoute.js';

/**
 * 创建 Express 服务器
 * @returns {Express.Application} Express 应用实例
 */
export function createServer() {
  // 创建 Express 应用
  const app = express();
  
  // 中间件配置
  app.use(express.json());
  
  // 注册路由
  app.use('/', mainRouter);
  app.use('/api', chatRouter);
  
  // 404 处理
  app.use(notFoundHandler);
  
  // 错误处理中间件
  app.use(errorHandler);
  
  return app;
}

/**
 * 启动服务器
 * @param {Express.Application} app - Express 应用实例
 * @returns {http.Server} HTTP 服务器实例
 */
export function startServer(app) {
  // 启动服务器并添加错误处理
  const server = app.listen(config.server.port, config.server.host, () => {
    const address = server.address();
    if (address && typeof address === 'object') {
      console.log(`服务器运行在 http://${address.address}:${address.port}`);
      console.log(`环境变量 OPENAI_API_KEY 加载: ${!!process.env.OPENAI_API_KEY}`);
    } else {
      console.log(`服务器成功启动在端口 ${config.server.port}`);
    }
  });
  
  // 处理服务器错误
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`端口 ${config.server.port} 已被占用`);
    } else {
      console.error('服务器启动失败:', error);
    }
  });
  
  // 处理进程终止信号
  process.on('SIGINT', () => {
    console.log('接收到终止信号，正在关闭服务器...');
    server.close(() => {
      console.log('服务器已关闭');
      process.exit(0);
    });
  });
  
  return server;
}