<script setup lang="ts">
import { ref, ref as createRef } from 'vue'
import WelcomeWrapper from '@/components/welcome/welcome-wrapper.vue'
import { EditorSender } from 'vue-element-plus-x'
import type { SubmitResult } from 'vue-element-plus-x/types/EditorSender'
import { advancedStreamRequest } from '@/api'
import { BubbleList } from 'vue-element-plus-x'
import type { BubbleListItemProps, BubbleListProps } from 'vue-element-plus-x/types/BubbleList'

type listType = BubbleListItemProps & {
  key: number
  role: 'user' | 'ai'
}
// 聊天消息列表
const chatMessages = ref<BubbleListProps<listType>['list']>([])
const messageInput = ref('')
const editorRef = createRef()
const streaming = ref(false)
let aiMessageIndex: number = 0

/**
 * 使用流式请求发送消息
 *
 * 关于使用EventSource的讨论：
 * 1. EventSource是浏览器原生支持的SSE(Server-Sent Events)客户端API
 * 2. 优点：自动重连机制、API简洁、原生支持SSE格式解析
 * 3. 缺点：EventSource只能使用GET请求，无法在请求体中发送数据
 *
 * 当前场景下不适合使用EventSource的原因：
 * - 我们需要使用POST请求并在请求体中发送用户消息
 * - 使用fetch+ReadableStream可以更好地满足当前需求，支持POST请求和自定义headers
 */
const handleStreamSubmit = async (payload: SubmitResult) => {
  console.log('提交的消息(流式):', payload.text)

  try {
    streaming.value = true

    // 清空输入框
    messageInput.value = ''
    editorRef.value?.clear()

    // 生成唯一ID
    const userMessageId = Number(new Date())
    const aiMessageId = userMessageId + 1

    // 添加用户消息到聊天记录
    chatMessages.value.push({
      key: userMessageId,
      role: 'user',
      placement: 'end',
      content: payload.text,
      loading: false,
      shape: 'corner',
      variant: 'outlined',
      isMarkdown: false,
      typing: false,
      avatar: 'https://avatars.githubusercontent.com/u/76239030?v=4',
      avatarSize: '24px',
      avatarGap: '12px',
    })

    // 更新aiMessageIndex，使其指向即将添加的AI消息的索引
    aiMessageIndex = chatMessages.value.length

    // 添加一个空的AI消息作为占位符
    chatMessages.value.push({
      key: aiMessageId,
      role: 'ai',
      placement: 'start',
      content: '',
      loading: false,
      shape: 'corner',
      variant: 'filled',
      isMarkdown: true,
      typing: true, // 开启打字效果
      isFog: true, // 开启打字雾化效果
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
      avatarSize: '24px',
      avatarGap: '12px',
    })

    // 使用高级流式请求方法
    // 当前使用fetch+ReadableStream实现，适合需要POST请求的聊天场景
    await advancedStreamRequest({
      url: '/chat',
      method: 'POST',
      // @ts-expect-error 添加缺失的 headers 属性，忽略 Content-Type 错误
      headers: {
        'Content-Type': 'application/json',
      },
      data: {
        messages: [
          {
            role: 'user',
            content: payload.text,
          },
        ],
      },
      streamCallback: {
        onData: (chunk: string) => {
          console.log('收到流式数据:', chunk)
          // 更新AI消息内容
          if (chatMessages.value[aiMessageIndex]) {
            const aiMessage = chatMessages.value[aiMessageIndex]
            if (aiMessage) {
              aiMessage.content += chunk
            }
          }
        },
        onComplete: () => {
          console.log('流式响应完成')
          // 关闭打字效果
          if (chatMessages.value[aiMessageIndex]) {
            const aiMessage = chatMessages.value[aiMessageIndex]
            if (aiMessage) {
              aiMessage.typing = false
              aiMessage.isFog = false
            }
          }
          streaming.value = false
          editorRef.value?.clear()
        },
        onError: (error: Error) => {
          console.error('流式请求错误:', error)
          alert('流式消息发送失败，请稍后重试')
          // 在错误情况下也关闭打字效果
          if (chatMessages.value[aiMessageIndex]) {
            const aiMessage = chatMessages.value[aiMessageIndex]
            if (aiMessage) {
              aiMessage.typing = false
              aiMessage.isFog = false
            }
          }
          streaming.value = false
          editorRef.value?.clear()
        },
      },
    })
  } catch (error) {
    console.error('发送流式消息失败:', error)
    alert('流式消息发送失败，请稍后重试')
    // 在错误情况下也关闭打字效果
    if (chatMessages.value[aiMessageIndex]) {
      const aiMessage = chatMessages.value[aiMessageIndex]
      if (aiMessage) {
        aiMessage.typing = false
        aiMessage.isFog = false
      }
    }
    streaming.value = false
    editorRef.value?.clear()
  }
}

// 滚动到底部的辅助函数
const scrollToBottom = () => {
  const chatContainer = document.querySelector('.chat-container')
  if (chatContainer) {
    setTimeout(() => {
      chatContainer.scrollTop = chatContainer.scrollHeight
    }, 100)
  }
}
</script>

<template>
  <div class="app">
    <WelcomeWrapper />

    <!-- 聊天记录 - 使用BubbleList组件 -->
    <div class="chat-container" v-if="chatMessages.length > 0">
      <BubbleList
        :list="chatMessages"
        max-height="calc(100vh - 200px)"
        @update:list="scrollToBottom"
      />
    </div>

    <!-- 消息输入区域 - 使用EditorSender组件的高级特性 -->
    <div class="input-container">
      <EditorSender
        placeholder="💌 欢迎使用 Element-Plus-X ~"
        @submit="handleStreamSubmit"
        :loading="streaming"
        class="editor-sender"
        v-model="messageInput"
        ref="editorRef"
        clearable
        :maxLength="2000"
        submitType="enter"
        :customStyle="{ maxHeight: '200px' }"
      >
      </EditorSender>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 20px 200px;
  box-sizing: border-box;
  position: relative;
  background-color: #f5f7fa;
  justify-content: center;
  gap: 20px;
}

/* 聊天记录容器 - 适配BubbleList组件 */
.chat-container {
  flex: 1;
  overflow-y: auto;
  /* margin: 20px 0; */
  padding: 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 输入区域容器 */
.input-container {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

/* 编辑器发送器 */
.editor-sender {
  flex: 1;
}

/* 加载状态遮罩样式 */
.loading-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.loading-content {
  background-color: white;
  padding: 30px 40px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.loading-content p {
  margin: 0;
  color: #333;
  font-size: 16px;
  font-weight: 500;
}

/* 为BubbleList组件添加额外样式 */
:deep(.el-bubble-list) {
  /* 确保内部气泡有足够的间距 */
  > .el-bubble-list-item {
    margin-bottom: 16px;
  }
}

/* 自定义AI消息的样式 */
:deep(.el-bubble-list-item.start.filled.corner) {
  /* AI消息的特定样式 */
}

/* 自定义用户消息的样式 */
:deep(.el-bubble-list-item.end.outlined.corner) {
  /* 用户消息的特定样式 */
}
</style>
