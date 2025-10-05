// OpenAI 服务模块
import OpenAI from "openai";
import { config } from "../config/index.js";

// 初始化 OpenAI 客户端
const openai = new OpenAI({
  baseURL: config.openai.baseURL,
  apiKey: config.openai.apiKey,
});

/**
 * 发送聊天完成请求并处理流式响应
 * @param {Array} messages - 消息数组
 * @param {Response} res - Express 响应对象
 * @returns {Promise<void>}
 */
export async function streamChatCompletion(messages, res) {
  try {
    // 设置响应头以支持流式传输
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // 调用 OpenAI API 获取流式响应
    const stream = await openai.chat.completions.create({
      model: config.openai.model,
      messages: messages || [
        {
          role: "system",
          content: "You are a helpful assistant.",
        },
        {
          role: "user",
          content: "你好",
        },
      ],
      stream: true,
    });
    // 处理流式响应
    try {
      if (stream && typeof stream === "object") {
        // 确保stream是可迭代的对象
        for await (const chunk of stream) {
          try {
            // 确保chunk是有效的对象
            if (
              chunk &&
              typeof chunk === "object" &&
              chunk.choices &&
              Array.isArray(chunk.choices)
            ) {
              const content = chunk.choices[0]?.delta?.content;
              if (content && typeof content === "string") {
                // 发送数据块到客户端
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
                // 在服务器端打印响应内容（可选）
                process.stdout.write(content);
              }
            }
          } catch (chunkError) {
            console.error("处理响应块时出错:", chunkError);
          }
        }
      } else {
        console.error("无效的stream对象:", stream);
      }
    } catch (streamError) {
      console.error("处理流式响应时出错:", streamError);
      // 确保响应已经结束
      if (!res.writableEnded) {
        res.status(500).json({
          error: streamError.message || "处理流式响应失败",
        });
      }
      throw streamError; // 重新抛出以在外部catch中处理
    }

    // 发送结束信号
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    console.error("Error in chat completion:", error);
    // 确保响应已经结束
    if (!res.writableEnded) {
      res.status(500).json({
        error: error.message || "Failed to generate response",
      });
    }
  }
}

// 导出 OpenAI 客户端（如果需要直接使用）
export { openai };
