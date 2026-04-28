# IMAGE2 商业化 MVP

## 功能
- Next.js 14 + TypeScript + Tailwind 图片工作台
- NextAuth 登录（Credentials + Google）
- PostgreSQL + Prisma 数据模型（任务、图片、提示词版本、会话、积分、管理日志）
- BullMQ + Redis 异步任务队列
- OpenAI Image API 调用并上传到 S3/R2
- 图片卡片与描述/IMAGE2/LTX/WAN 提示词严格通过 `generatedImageId` 绑定
- 单项 AI 优化、版本记录、会话记录
- 图片列表检索、收藏、导出 Excel
- 管理员看板 + 积分手动调整

## 启动
1. 复制 `.env.example` 为 `.env`，填写配置。
2. 安装依赖：
   ```bash
   npm install
   ```
3. 生成 Prisma 客户端并迁移：
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run prisma:seed
   ```
4. 启动应用与 worker：
   ```bash
   npm run dev
   npm run worker
   ```

或使用 Docker Compose：
```bash
docker compose up --build
```

## 默认账号
- admin@example.com / Admin123456
- user@example.com / User123456

## 二期预留
- Stripe 支付充值
- SSE 实时任务推送
- 多模型路由与成本报表
