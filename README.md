# AI 聊天助手应用

<div align="center">
  <h3>一个基于 Vue 3 和 OpenAI 的智能聊天应用</h3>
</div>

## 项目简介

这是一个全栈 AI 聊天应用，前端采用 Vue 3 构建现代化界面，后端通过 Express 与 OpenAI API 集成，实现流畅的智能对话体验。

## 技术栈

### 前端
- **框架**：Vue 3
- **语言**：TypeScript
- **构建工具**：Vite
- **状态管理**：Pinia
- **路由**：Vue Router
- **UI 组件库**：vue-element-plus-x
- **样式预处理器**：SCSS
- **HTTP 客户端**：Axios

### 后端
- **运行环境**：Node.js
- **Web 框架**：Express
- **AI 服务**：OpenAI API
- **配置管理**：dotenv

## 项目结构

```
my_AI_chat/
├── AI_chat/             # 前端项目
│   ├── src/             # 前端源码
│   │   ├── App.vue      # 主应用组件
│   │   ├── main.ts      # 应用入口
│   │   ├── api/         # API 接口定义
│   │   ├── components/  # 自定义组件
│   │   ├── router/      # 路由配置
│   │   ├── stores/      # 状态管理
│   │   └── style/       # 样式文件
│   ├── index.html       # HTML 入口
│   ├── package.json     # 前端依赖配置
│   └── vite.config.ts   # Vite 配置
├── back/                # 后端项目
│   ├── src/             # 后端源码
│   │   ├── config/      # 配置文件
│   │   ├── routes/      # 路由定义
│   │   ├── services/    # 业务服务
│   │   └── utils/       # 工具函数
│   ├── index.js         # 后端入口
│   └── package.json     # 后端依赖配置
└── README.md            # 项目文档
```

## 功能特性

### 前端功能
- 现代化聊天界面，支持用户和 AI 消息区分显示
- 实时流式响应，提升交互体验
- 打字效果和雾化效果，增强用户体验
- 消息自动滚动和 Markdown 渲染
- 响应式设计，适配不同设备

### 后端功能
- RESTful API 设计
- 流式数据传输，优化性能
- OpenAI API 集成
- 错误处理和日志记录
- 环境变量配置，保障安全

## 快速开始

### 环境要求
- **Node.js**：^20.19.0 或 >=22.12.0
- **包管理器**：npm/yarn/pnpm

### 前置条件
1. 获取 OpenAI API Key
2. 克隆项目代码

```bash
git clone <项目仓库地址>
cd my_AI_chat
```

### 后端启动

1. 进入后端目录并安装依赖

```bash
cd back
pnpm install
```

2. 创建环境配置文件

```bash
cp .env.example .env
# 编辑 .env 文件，配置 OpenAI API Key
```

3. 启动后端服务

```bash
pnpm start
# 或使用开发模式（如果有配置）
# pnpm dev
```

### 前端启动

1. 进入前端目录并安装依赖

```bash
cd ../AI_chat
pnpm install
```

2. 启动开发服务器

```bash
pnpm dev
```

3. 浏览器访问 [http://localhost:5173](http://localhost:5173)

## 开发指南

### 前端开发
- **组件开发**：在 `src/components/` 目录下创建新组件
- **API 调用**：使用 `src/api/` 中定义的请求方法
- **样式开发**：使用 SCSS 编写样式，支持嵌套和变量
- **代码规范**：使用 ESLint 和 Prettier 保持代码质量

### 后端开发
- **路由扩展**：在 `src/routes/` 中添加新的路由
- **服务实现**：在 `src/services/` 中编写业务逻辑
- **配置管理**：通过环境变量和 `src/config/` 进行配置

## 构建部署

### 前端构建

```bash
cd AI_chat
pnpm build
```

构建后的文件将生成在 `dist/` 目录中，可以部署到任何静态文件服务器。

### 完整部署
1. 构建前端静态文件
2. 配置生产环境变量
3. 使用 PM2 等进程管理器管理后端服务
4. 配置反向代理（如 Nginx）

## 许可证

MIT License

## 致谢

- [Vue.js](https://vuejs.org/)
- [OpenAI](https://openai.com/)
- [Express](https://expressjs.com/)
- [Element Plus](https://element-plus.org/)