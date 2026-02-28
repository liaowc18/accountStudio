# UserAccountStudio - 用户账户工作室

## 项目概览

**UserAccountStudio** 是公司级统一用户中心（IdP），面向内部系统开发者和运营人员，提供「账户统一收拢、能力开箱即用」的一站式方案。

- **全局统一 UID**：每个用户跨系统唯一标识
- **开发者中心**：SDK / API / SKILL 开箱即用，无需手写 OAuth
- **运营控制台**：用户管理、内外用户区分、外部用户禁用、操作审计
- **统一 IdP 页**：登录 / 注册 / 改密，支持跳转或 iframe 嵌入

## 访问地址（本地开发）

| 页面 | URL | 说明 |
|------|-----|------|
| 工作室登录 | `http://localhost:3000/` | 登录入口，可选运营/开发者路径 |
| 开发者中心 | `http://localhost:3000/dev` | 推荐集成路径、统计、API 参考 |
| 注册应用 | `http://localhost:3000/dev/register-app` | 应用自助注册表单 |
| 我的应用 | `http://localhost:3000/dev/apps` | 应用列表与凭证管理 |
| SKILL & 文档 | `http://localhost:3000/dev/skill` | 登录/注册/改密/日志 SKILL 下载 |
| 用户列表 | `http://localhost:3000/ops/users` | 运营台用户管理（禁用/恢复） |
| 操作审计 | `http://localhost:3000/ops/audit` | 审计日志查询与导出 |
| IdP 登录 | `http://localhost:3000/idp/login` | 统一登录页（支持 iframe） |
| IdP 注册 | `http://localhost:3000/idp/register` | 外部用户注册页 |
| IdP 改密 | `http://localhost:3000/idp/change-pwd` | 密码修改页 |

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| GET | `/api/users` | 用户列表 |
| GET | `/api/apps` | 应用列表 |
| GET | `/api/audit` | 审计日志 |
| GET | `/api/userinfo` | 用户信息（需 token） |
| POST | `/api/token/introspect` | Token 校验 |
| POST | `/api/context-log` | 写入用户上下文日志 |

## 技术栈

- **框架**：Hono v4 (TypeScript)
- **部署**：Cloudflare Pages
- **构建**：Vite + @hono/vite-build
- **样式**：Tailwind CSS (CDN) + Custom CSS
- **图标**：Font Awesome 6

## 用户角色

| 角色 | 入口 | 权限 |
|------|------|------|
| 开发者 | `/dev` | 应用注册、SKILL/文档下载 |
| 运营 | `/ops/users` | 用户管理、审计查看、外部用户禁用 |
| 最终用户 | `/idp/*` | 登录/注册/改密（IdP 页） |

## 本地开发

```bash
npm install
npm run build
pm2 start ecosystem.config.cjs
# 或
npx wrangler pages dev dist --ip 0.0.0.0 --port 3000
```

## 部署到 Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name user-account-studio
```

## 已实现功能（MVP）

- [x] 工作室登录页（角色区分）
- [x] 开发者中心首屏（推荐路径 + 进度清单 + API 参考）
- [x] 应用自助注册（表单 + 成功弹窗 + 凭证展示）
- [x] 我的应用列表（凭证查看 Modal）
- [x] SKILL & 文档（4 个 SKILL + SDK 下载 + API 基础信息）
- [x] 运营台用户列表（内外用户 Tag + 状态 + 行内禁用/恢复）
- [x] 禁用确认 Modal（二次确认弹窗）
- [x] 操作审计列表（筛选 + 汇总卡片 + 导出）
- [x] IdP 统一页（登录/注册/改密 三模式）
- [x] 全套 REST API 端点

## 待实现（Post-MVP）

- [ ] 真实 Keycloak 集成
- [ ] 泛微 OA 用户同步
- [ ] 外部用户资料编辑
- [ ] 用户上下文日志读 API
- [ ] 应用注册审批流程
- [ ] 数据持久化（Cloudflare D1）

**最后更新**：2026-02-28  
**状态**：✅ 开发中（MVP 原型已可用）
