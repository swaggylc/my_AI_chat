// 配置模块
import dotenv from 'dotenv';
import path from 'path';

// 加载环境变量
try {
  // 指定.env文件路径为back目录下的.env文件
  const envPath = path.resolve(process.cwd(), '.env');
  const result = dotenv.config({ path: envPath });
  if (result.error) {
    console.error('Error loading .env file:', result.error);
  } else {
    console.log(`Loaded environment variables: ${Object.keys(result.parsed || {}).length}`);
  }
} catch (error) {
  console.error('Error loading environment variables:', error);
}

// 导出配置
export const config = {
  server: {
    port: process.env.PORT || 3000,
    host: '0.0.0.0' // 绑定到所有接口
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || 'ms-27cd7116-dce3-46fb-9df3-e5875d55ab1d',
    baseURL: process.env.OPENAI_API_BASE_URL || 'https://api-inference.modelscope.cn/v1',
    model: process.env.OPENAI_MODEL || 'Qwen/Qwen3-Next-80B-A3B-Instruct'
  }
};