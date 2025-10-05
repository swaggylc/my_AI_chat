import axios from 'axios'
import type {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  AxiosAdapter,
} from 'axios'

// API response interface
export interface ApiResponse {
  code: number
  message?: string
  [key: string]: unknown
}

// 创建axios实例
const service: AxiosInstance = axios.create({
  // 基础URL
  baseURL: import.meta.env.VITE_APP_API_BASE_URL || '/api',
  // 请求超时时间
  timeout: 10000,
  // 请求头配置
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 在发送请求之前做些什么
    // 例如：添加token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers = config.headers || axios.defaults.headers.common
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => {
    // 对请求错误做些什么
    console.error('请求错误:', error)
    return Promise.reject(error)
  },
)

// 响应拦截器
service.interceptors.response.use(
  <T = unknown>(response: AxiosResponse<T & ApiResponse>) => {
    // 对响应数据做点什么
    const res = response.data as ApiResponse

    // 根据实际后端接口约定进行判断
    if (res.code !== 200) {
      // 错误处理
      handleError(res)
      return Promise.reject(new Error(res.message || 'Error'))
    }

    return response.data
  },
  (error: AxiosError) => {
    // 对响应错误做点什么
    console.error('响应错误:', error)

    // 处理网络错误
    if (error.response) {
      // 服务器返回错误状态码
      handleStatusError(error.response.status)
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('网络错误，请检查网络连接')
    } else {
      // 设置请求时发生的错误
      console.error('请求配置错误:', error.message)
    }

    return Promise.reject(error)
  },
)

// 错误处理函数
function handleError(res: ApiResponse): void {
  const { code, message } = res
  switch (code) {
    case 401:
      // 未授权，需要重新登录
      console.error('未授权，请重新登录')
      // 可以在这里跳转到登录页面
      break
    case 403:
      // 禁止访问
      console.error('拒绝访问')
      break
    case 404:
      // 请求资源不存在
      console.error('请求的资源不存在')
      break
    case 500:
      // 服务器内部错误
      console.error('服务器内部错误')
      break
    default:
      console.error(message || '请求失败')
  }
}

// 状态码错误处理
function handleStatusError(status: number): void {
  switch (status) {
    case 401:
      console.error('认证失败，请重新登录')
      // 可以在这里跳转到登录页面
      break
    case 403:
      console.error('没有权限访问该资源')
      break
    case 404:
      console.error('请求的资源不存在')
      break
    case 500:
      console.error('服务器内部错误')
      break
    case 502:
      console.error('网关错误')
      break
    case 503:
      console.error('服务不可用')
      break
    case 504:
      console.error('网关超时')
      break
    default:
      console.error(`请求失败，状态码：${status}`)
  }
}

// 流式请求方法
export interface StreamCallback {
  onData: (chunk: string) => void
  onError?: (error: Error) => void
  onComplete?: () => void
}

export interface StreamOptions extends Omit<InternalAxiosRequestConfig, 'responseType'> {
  streamCallback: StreamCallback
}

/**
 * 处理流式响应的请求方法
 */
export const streamRequest = async (options: StreamOptions): Promise<void> => {
  const { streamCallback, ...config } = options
  const { onData, onError, onComplete } = streamCallback

  try {
    // 在浏览器环境中使用text类型，让axios自动处理流式数据
    const response = await service.request({
      ...config,
      responseType: 'text',
    })

    // 对于完整的流式响应，直接处理整个返回内容
    onData(response.data)

    // 通知完成
    if (onComplete) {
      onComplete()
    }
  } catch (error) {
    if (onError) {
      onError(error as Error)
    } else {
      console.error('Request error:', error)
    }
  }
}

/**
 * 高级流式请求方法（适用于支持ReadableStream的现代浏览器）
 */
export const advancedStreamRequest = async (options: StreamOptions): Promise<void> => {
  const { streamCallback, ...config } = options
  const { onData, onError, onComplete } = streamCallback

  try {
    // 使用fetch API而不是axios来获得更好的流式支持
    let url: string
    const baseUrl = import.meta.env.VITE_APP_API_BASE_URL || '/api'

    // 安全地构建URL，避免URL构造函数错误
    if (config.url && config.url.startsWith('http')) {
      // 如果是绝对URL，直接使用
      url = config.url as string
    } else {
      // 构建相对URL，确保baseUrl格式正确
      const safeBaseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
      url = safeBaseUrl + (config.url as string).replace(/^\//, '')
    }

    const fetchOptions: RequestInit = {
      method: config.method || 'GET',
      headers: {},
    }

    // 复制axios配置到fetch配置，但保留Content-Type设置
    if (config.headers) {
      // 手动转换headers，确保类型兼容
      const convertedHeaders: Record<string, string> = {};
      
      // 转换用户提供的headers
      for (const [key, value] of Object.entries(config.headers)) {
        if (value !== undefined) {
          convertedHeaders[key] = Array.isArray(value) ? value.join(', ') : String(value);
        }
      }
      
      // 合并默认headers（如果有）
      fetchOptions.headers = { ...convertedHeaders, ...fetchOptions.headers };
    }

    if (config.data) {
      fetchOptions.body = JSON.stringify(config.data)
    }

    const response = await fetch(url, fetchOptions)

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('Response body is not a readable stream')
    }

    const decoder = new TextDecoder('utf-8')
    let done = false
    let buffer = ''

    // 改进的SSE解析器，处理所有消息
    while (!done) {
      const { value, done: doneReading } = await reader.read()
      done = doneReading

      if (value) {
        // 解码当前chunk并添加到buffer
        const chunk = decoder.decode(value, { stream: true })
        buffer += chunk

        // 处理所有完整的消息（以\n\n分隔）
        while (true) {
          // 查找消息分隔符
          const separatorIndex = buffer.indexOf('\n\n')

          // 如果没有找到完整的消息，退出循环，等待下一个chunk
          if (separatorIndex === -1) {
            break
          }

          // 提取并处理完整的消息
          const message = buffer.substring(0, separatorIndex)
          // 更新buffer，保留剩余部分
          buffer = buffer.substring(separatorIndex + 2)

          if (!message.trim()) {
            continue
          }

          // 检查是否是结束信号
          if (message.trim() === 'data: [DONE]') {
            done = true
            break
          }

          // 处理data字段
          if (message.startsWith('data:')) {
            const dataPart = message.substring(5).trim()

            try {
              // 尝试解析JSON数据
              const parsed = JSON.parse(dataPart)
              if (parsed.content) {
                onData(parsed.content)
              }
            } catch (e) {
              // 如果不是有效的JSON，直接使用内容
              onData(dataPart)
            }
          }
        }
      }
    }

    // 处理buffer中剩余的任何数据
    if (buffer.trim()) {
      if (buffer.trim() === 'data: [DONE]') {
        // 结束信号
      } else if (buffer.startsWith('data:')) {
        const dataPart = buffer.substring(5).trim()
        try {
          const parsed = JSON.parse(dataPart)
          if (parsed.content) {
            onData(parsed.content)
          }
        } catch (e) {
          onData(dataPart)
        }
      }
    }

    if (onComplete) {
      onComplete()
    }
  } catch (error) {
    if (onError) {
      onError(error as Error)
    } else {
      console.error('Advanced stream request error:', error)
    }
  }
}

export default service
