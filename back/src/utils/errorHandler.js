// 错误处理工具

/**
 * 统一错误处理函数
 * @param {Error} err - 错误对象
 * @param {Object} req - Express 请求对象
 * @param {Object} res - Express 响应对象
 * @param {Function} next - Express 下一个中间件函数
 */
export function errorHandler(err, req, res, next) {
  console.error('Error:', err);
  
  // 确定错误状态码
  const statusCode = err.statusCode || 500;
  
  // 确定错误消息
  const message = err.message || 'Internal Server Error';
  
  // 返回错误响应
  res.status(statusCode).json({
    error: message,
    status: statusCode,
    path: req.path,
    timestamp: new Date().toISOString()
  });
}

/**
 * 404 错误处理
 * @param {Object} req - Express 请求对象
 * @param {Object} res - Express 响应对象
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    status: 404,
    path: req.path,
    timestamp: new Date().toISOString()
  });
}