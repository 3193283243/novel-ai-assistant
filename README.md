小说AI助手
基于 AI 的网络小说创作辅助工具，帮助作者高效完成从灵感搜集到长篇连载的全流程创作。
功能
创作核心
小说创作 — 借助 AI 生成章节正文，支持续写、扩写、润色
检测修改 — 对已有文本进行 AI 检测和去 AI 味化处理
灵感管理 — 随时记录和整理创作灵感，不再丢失好点子
设定管理
角色编辑器 — 创建和管理小说角色档案，包括性格、外貌、背景等
世界观编辑器 — 构建完整的虚构世界设定体系
效率工具
项目看板 — 多项目并行管理，每个项目独立跟踪进度
热门趋势 — 了解当下网文热点和流行题材
自定义去AI规则 — 根据个人风格定制去 AI 味规则
导出与兼容
EPUB 导出 — 一键生成电子书格式，适配各种阅读器
DOCX 导出 — 输出 Word 文档，便于进一步编辑和排版
桌面应用 — 基于 Electron 构建，Windows 原生体验
截图
（准备中）
技术栈
层	技术
前端框架	React 19 + TypeScript
构建工具	Vite
桌面壳	Electron
样式	Tailwind CSS 4
图标	Lucide React
AI SDK	OpenAI SDK
路由	React Router 7
导出	docx、epub-gen-memory、JSZip
图表	Recharts
代码质量	ESLint + TypeScript 严格模式
快速开始
前置要求
Node.js >= 18
npm >= 9
安装
\\ash
克隆仓库
git clone https://github.com/3193283243/novel-ai-assistant.git
cd novel-ai-assistant
安装依赖
npm install
\\
开发
\\ash
启动 Web 开发服务器（浏览器预览）
npm run dev
启动 Electron 桌面应用开发模式
npm run electron:dev
\\
构建
\\ash
构建桌面安装包（Windows）
npm run electron:build
\\
构建产物位于   
elease/\ 目录。
项目结构
\  
novel-ai-assistant/
├── electron/          # Electron 主进程
│   ├── main.cjs       # 主进程入口
│   └── preload.cjs    # 预加载脚本
├── public/            # 静态资源
├── src/               # 前端源码
│   ├── components/    # 通用组件
│   ├── pages/         # 页面组件
│   ├── services/      # AI 服务封装
│   ├── store/         # 全局状态管理
│   ├── types/         # TypeScript 类型定义
│   ├── App.tsx        # 应用入口
│   └── main.tsx       # 挂载点
├── _scripts/          # 辅助脚本
├── package.json
├── vite.config.ts
└── electron-builder.json
\\
配置
应用使用 OpenAI 兼容 API 进行 AI 创作。在设置页面中填入你的 API Key 和接口地址即可使用。
支持自定义模型参数，包括：
模型选择
温度 / 随机性
最大 Token 数
Top P 采样
许可
本项目采用 MIT 许可证。
