// API统一导出文件
import { chatAPI } from './chat'
import request, { streamRequest, advancedStreamRequest } from './request'

// 导出所有API模块
export const API = {
  chat: chatAPI,
  request,
  streamRequest,
  advancedStreamRequest
}

// 导出各个单独的API模块，方便按需导入
export * from './chat'
export * from './request'

// 导出axios实例，方便某些特殊情况下直接使用
export { default as request } from './request'