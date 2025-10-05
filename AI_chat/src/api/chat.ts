import request from './request'

// 聊天相关API接口
export const chatAPI = {
  // 发送聊天消息
  sendMessage: (messages: string) => {
    return request({
      url: '/chat',
      method: 'POST',
      data: {
        messages,
      },
    })
  },

  // 获取聊天历史
  getChatHistory: (page: number = 1, pageSize: number = 20) => {
    return request({
      url: '/chat/history',
      method: 'GET',
      params: {
        page,
        pageSize,
      },
    })
  },

  // 清空聊天历史
  clearChatHistory: () => {
    return request({
      url: '/chat/history/clear',
      method: 'DELETE',
    })
  },

  // 获取模型列表
  getModels: () => {
    return request({
      url: '/models',
      method: 'GET',
    })
  },

  // 设置默认模型
  setDefaultModel: (modelId: string) => {
    return request({
      url: '/models/default',
      method: 'POST',
      data: {
        modelId,
      },
    })
  },
}

// 导出默认模块
export default chatAPI
