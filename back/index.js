// 应用入口文件
import { createServer, startServer } from './src/utils/server.js';

// 创建并启动服务器
const app = createServer();
const server = startServer(app);

// 导出服务器实例（如果需要在其他地方使用）
export { app, server };
