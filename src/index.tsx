import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'

const app = new Hono()

// Serve static assets
app.use('/static/*', serveStatic({ root: './' }))

// ===== Mock Data =====
const mockUsers = [
  { id: 1, uid: 'uid_001', name: '张三', email: 'zhangsan@company.com', phone: '', type: 'internal', status: 'active', dept: '技术部', createdAt: '2024-01-15' },
  { id: 2, uid: 'uid_002', name: '李四', email: 'lisi@company.com', phone: '', type: 'internal', status: 'active', dept: '运营部', createdAt: '2024-01-20' },
  { id: 3, uid: 'uid_003', name: '王五', email: 'wangwu@company.com', phone: '', type: 'internal', status: 'active', dept: '产品部', createdAt: '2024-02-01' },
  { id: 4, uid: 'uid_004', name: 'Alice', email: 'alice@partner.com', phone: '13812345678', type: 'external', status: 'active', dept: '', createdAt: '2024-02-10' },
  { id: 5, uid: 'uid_005', name: 'Bob', email: 'bob@supplier.com', phone: '13987654321', type: 'external', status: 'disabled', dept: '', createdAt: '2024-02-15' },
  { id: 6, uid: 'uid_006', name: '赵六', email: 'zhaoliu@company.com', phone: '', type: 'internal', status: 'active', dept: '财务部', createdAt: '2024-03-01' },
  { id: 7, uid: 'uid_007', name: 'Carol', email: 'carol@client.com', phone: '13655551234', type: 'external', status: 'active', dept: '', createdAt: '2024-03-05' },
  { id: 8, uid: 'uid_008', name: '孙七', email: 'sunqi@company.com', phone: '', type: 'internal', status: 'active', dept: '销售部', createdAt: '2024-03-10' },
]

const mockApps = [
  { id: 1, name: '内部 CRM 系统', clientId: 'crm-client-001', callbackUrl: 'https://crm.company.com/callback', status: 'active', createdAt: '2024-02-01', description: '客户关系管理系统' },
  { id: 2, name: '项目管理平台', clientId: 'pm-client-002', callbackUrl: 'https://pm.company.com/callback', status: 'active', createdAt: '2024-02-15', description: '内部项目协作平台' },
  { id: 3, name: '数据分析台', clientId: 'bi-client-003', callbackUrl: 'https://bi.company.com/callback', status: 'active', createdAt: '2024-03-01', description: '业务数据分析与可视化' },
]

const mockAuditLogs = [
  { id: 1, operator: '运营-小李', action: '禁用用户', target: 'Bob (uid_005)', ip: '192.168.1.10', time: '2026-02-28 14:32:11', type: 'user_disable' },
  { id: 2, operator: '运营-小李', action: '查看用户列表', target: '全部用户', ip: '192.168.1.10', time: '2026-02-28 14:30:05', type: 'user_view' },
  { id: 3, operator: '管理员', action: '角色分配', target: '张三 (uid_001) → 开发者', ip: '192.168.1.1', time: '2026-02-27 09:15:43', type: 'role_assign' },
  { id: 4, operator: '开发者-小张', action: '注册应用', target: '内部 CRM 系统', ip: '192.168.1.20', time: '2026-02-27 10:22:30', type: 'app_register' },
  { id: 5, operator: '管理员', action: '角色分配', target: '李四 (uid_002) → 运营', ip: '192.168.1.1', time: '2026-02-26 16:50:00', type: 'role_assign' },
  { id: 6, operator: '开发者-小张', action: '下载 SKILL', target: '用户登录 SKILL', ip: '192.168.1.20', time: '2026-02-26 11:33:22', type: 'skill_download' },
  { id: 7, operator: '运营-小李', action: '恢复用户', target: 'Carol (uid_007)', ip: '192.168.1.10', time: '2026-02-25 15:10:08', type: 'user_enable' },
  { id: 8, operator: '开发者-小张', action: '注册应用', target: '项目管理平台', ip: '192.168.1.20', time: '2026-02-24 14:05:17', type: 'app_register' },
]

// ===== HTML Templates =====

const htmlShell = (title: string, content: string, extraHead = '') => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - UserAccountStudio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
  ${extraHead}
  <style>
    .sidebar-link { display:flex; align-items:center; gap:0.75rem; padding:0.625rem 1rem; border-radius:0.5rem; font-size:0.875rem; font-weight:500; color:#475569; transition:all 0.15s; cursor:pointer; }
    .sidebar-link:hover { background:#eff6ff; color:#2563eb; }
    .sidebar-link.active { background:#eff6ff; color:#2563eb; }
    .tag-internal { display:inline-flex; align-items:center; padding:2px 8px; border-radius:4px; font-size:0.75rem; font-weight:500; background:#dbeafe; color:#1d4ed8; }
    .tag-external { display:inline-flex; align-items:center; padding:2px 8px; border-radius:4px; font-size:0.75rem; font-weight:500; background:#ffedd5; color:#c2410c; }
    .tag-active { display:inline-flex; align-items:center; padding:2px 8px; border-radius:4px; font-size:0.75rem; font-weight:500; background:#dcfce7; color:#15803d; }
    .tag-disabled { display:inline-flex; align-items:center; padding:2px 8px; border-radius:4px; font-size:0.75rem; font-weight:500; background:#fee2e2; color:#b91c1c; }
    .btn-primary { display:inline-flex; align-items:center; gap:0.5rem; padding:0.5rem 1rem; background:#2563eb; color:white; font-size:0.875rem; font-weight:500; border-radius:0.5rem; transition:background 0.15s; text-decoration:none; border:none; cursor:pointer; }
    .btn-primary:hover { background:#1d4ed8; }
    .btn-secondary { display:inline-flex; align-items:center; gap:0.5rem; padding:0.5rem 1rem; background:white; color:#334155; font-size:0.875rem; font-weight:500; border-radius:0.5rem; border:1px solid #cbd5e1; transition:background 0.15s; text-decoration:none; cursor:pointer; }
    .btn-secondary:hover { background:#f8fafc; }
    .btn-danger { display:inline-flex; align-items:center; gap:0.5rem; padding:0.5rem 1rem; background:#dc2626; color:white; font-size:0.875rem; font-weight:500; border-radius:0.5rem; transition:background 0.15s; border:none; cursor:pointer; }
    .btn-danger:hover { background:#b91c1c; }
    .card { background:white; border-radius:0.75rem; border:1px solid #e2e8f0; box-shadow:0 1px 3px rgba(0,0,0,0.05); }
    .form-input { width:100%; padding:0.5rem 0.75rem; border:1px solid #cbd5e1; border-radius:0.5rem; font-size:0.875rem; outline:none; transition:border 0.15s; box-sizing:border-box; }
    .form-input:focus { border-color:#3b82f6; box-shadow:0 0 0 2px rgba(59,130,246,0.2); }
    .form-label { display:block; font-size:0.875rem; font-weight:500; color:#334155; margin-bottom:4px; }
    .table-th { padding:0.75rem 1rem; text-align:left; font-size:0.75rem; font-weight:600; color:#64748b; text-transform:uppercase; letter-spacing:0.05em; }
    .table-td { padding:0.75rem 1rem; font-size:0.875rem; color:#334155; }
  </style>
</head>
<body class="bg-slate-50 min-h-screen">
${content}
</body>
</html>`

const sidebarOps = (active: string) => `
<div class="w-56 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-screen">
  <div class="p-5 border-b border-slate-200">
    <div class="flex items-center gap-2 mb-1">
      <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
        <i class="fas fa-shield-alt text-white text-sm"></i>
      </div>
      <span class="font-bold text-slate-800 text-base">账户工作室</span>
    </div>
    <div class="text-xs text-slate-400 ml-10">运营控制台</div>
  </div>
  <nav class="flex-1 p-3 space-y-1">
    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-2">用户管理</p>
    <a href="/ops/users" class="sidebar-link ${active === 'users' ? 'active' : ''}">
      <i class="fas fa-users w-4"></i> 用户列表
    </a>
    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-2 mt-2">合规审计</p>
    <a href="/ops/audit" class="sidebar-link ${active === 'audit' ? 'active' : ''}">
      <i class="fas fa-clipboard-list w-4"></i> 操作审计
    </a>
  </nav>
  <div class="p-4 border-t border-slate-200">
    <div class="flex items-center gap-3">
      <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-sm">李</div>
      <div>
        <div class="text-sm font-medium text-slate-700">运营-小李</div>
        <div class="text-xs text-slate-400">运营角色</div>
      </div>
    </div>
    <a href="/" class="mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer">
      <i class="fas fa-sign-out-alt"></i> 退出登录
    </a>
  </div>
</div>`

const sidebarDev = (active: string) => `
<div class="w-56 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-screen">
  <div class="p-5 border-b border-slate-200">
    <div class="flex items-center gap-2 mb-1">
      <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
        <i class="fas fa-code text-white text-sm"></i>
      </div>
      <span class="font-bold text-slate-800 text-base">账户工作室</span>
    </div>
    <div class="text-xs text-slate-400 ml-10">开发者中心</div>
  </div>
  <nav class="flex-1 p-3 space-y-1">
    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-2">集成能力</p>
    <a href="/dev" class="sidebar-link ${active === 'home' ? 'active' : ''}">
      <i class="fas fa-home w-4"></i> 快速开始
    </a>
    <a href="/dev/apps" class="sidebar-link ${active === 'apps' ? 'active' : ''}">
      <i class="fas fa-th-large w-4"></i> 我的应用
    </a>
    <a href="/dev/skill" class="sidebar-link ${active === 'skill' ? 'active' : ''}">
      <i class="fas fa-bolt w-4"></i> SKILL & 文档
    </a>
    <a href="/dev/register-app" class="sidebar-link ${active === 'register' ? 'active' : ''}">
      <i class="fas fa-plus-circle w-4"></i> 注册应用
    </a>
  </nav>
  <div class="p-4 border-t border-slate-200">
    <div class="flex items-center gap-3">
      <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">张</div>
      <div>
        <div class="text-sm font-medium text-slate-700">开发者-小张</div>
        <div class="text-xs text-slate-400">开发者角色</div>
      </div>
    </div>
    <a href="/" class="mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer">
      <i class="fas fa-sign-out-alt"></i> 退出登录
    </a>
  </div>
</div>`

// ===== Route: Login Page (Screen 1) =====
app.get('/', (c) => {
  const content = `
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
    <!-- Background pattern -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 opacity-5 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500 opacity-5 rounded-full blur-3xl"></div>
    </div>
    <div class="relative w-full max-w-sm">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-lg mb-4">
          <i class="fas fa-shield-alt text-white text-2xl"></i>
        </div>
        <h1 class="text-2xl font-bold text-white">UserAccount Studio</h1>
        <p class="text-slate-400 text-sm mt-1">用户账户工作室 · 统一身份中心</p>
      </div>
      <!-- Login Card -->
      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <h2 class="text-xl font-semibold text-slate-800 mb-6 text-center">登录工作室</h2>
        <form id="loginForm" class="space-y-4">
          <div>
            <label class="form-label">账号</label>
            <input type="text" id="username" placeholder="请输入账号 / 邮箱" class="form-input" value="ops@company.com">
          </div>
          <div>
            <label class="form-label">密码</label>
            <div class="relative">
              <input type="password" id="password" placeholder="请输入密码" class="form-input pr-10" value="password123">
              <button type="button" onclick="togglePwd()" class="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                <i class="fas fa-eye text-sm" id="eyeIcon"></i>
              </button>
            </div>
          </div>
          <div id="errorMsg" class="hidden bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
            <i class="fas fa-exclamation-circle mr-2"></i>账号或密码不正确，请重试
          </div>
          <button type="submit" class="w-full btn-primary justify-center py-2.5 text-base">
            <i class="fas fa-sign-in-alt"></i> 登录
          </button>
        </form>
        <!-- Role Selector Demo -->
        <div class="mt-6 pt-6 border-t border-slate-100">
          <p class="text-xs text-center text-slate-400 mb-3">演示快速入口</p>
          <div class="grid grid-cols-2 gap-3">
            <a href="/ops/users" class="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-green-400 hover:bg-green-50 transition-all group cursor-pointer">
              <div class="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <i class="fas fa-user-cog text-green-600"></i>
              </div>
              <span class="text-xs font-medium text-slate-600 group-hover:text-green-700">运营台</span>
            </a>
            <a href="/dev" class="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all group cursor-pointer">
              <div class="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                <i class="fas fa-code text-indigo-600"></i>
              </div>
              <span class="text-xs font-medium text-slate-600 group-hover:text-indigo-700">开发者中心</span>
            </a>
          </div>
        </div>
        <p class="text-center text-xs text-slate-400 mt-4">
          通过 <span class="text-blue-600 font-medium">IdP 统一身份认证</span> 安全登录
        </p>
      </div>
    </div>
  </div>
  <script>
    function togglePwd() {
      const p = document.getElementById('password');
      const i = document.getElementById('eyeIcon');
      if (p.type === 'password') { p.type = 'text'; i.className = 'fas fa-eye-slash text-sm'; }
      else { p.type = 'password'; i.className = 'fas fa-eye text-sm'; }
    }
    document.getElementById('loginForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const u = document.getElementById('username').value;
      const p = document.getElementById('password').value;
      if (!u || !p) { document.getElementById('errorMsg').classList.remove('hidden'); return; }
      if (u.includes('ops') || u === 'ops@company.com') { window.location.href = '/ops/users'; }
      else { window.location.href = '/dev'; }
    });
  </script>`
  return c.html(htmlShell('登录', content))
})

// ===== Route: Developer Home (Screen 2) =====
app.get('/dev', (c) => {
  const steps = [
    { num: 1, icon: 'fa-plus-circle', color: 'indigo', title: '注册应用', desc: '填写应用名称与回调地址，立即生效获取 client_id', href: '/dev/register-app', done: true },
    { num: 2, icon: 'fa-bolt', color: 'purple', title: '获取 SKILL & SDK', desc: '下载登录/注册/改密/日志 SKILL，配合 AI 工具快速集成', href: '/dev/skill', done: true },
    { num: 3, icon: 'fa-check-circle', color: 'green', title: '完成首次调通', desc: '按 SKILL 说明调起 IdP 登录页并验证 token，端到端通！', href: '/dev/apps', done: false },
  ]
  const stepsHtml = steps.map(s => `
    <a href="${s.href}" class="card p-5 hover:shadow-md transition-shadow cursor-pointer group">
      <div class="flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-${s.color}-100 flex items-center justify-center flex-shrink-0 group-hover:bg-${s.color}-200 transition-colors">
          <i class="fas ${s.icon} text-${s.color}-600"></i>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <span class="text-xs font-bold text-slate-400">STEP ${s.num}</span>
            ${s.done ? '<span class="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full"><i class="fas fa-check"></i> 已完成</span>' : '<span class="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full"><i class="fas fa-clock"></i> 待操作</span>'}
          </div>
          <h3 class="font-semibold text-slate-800 group-hover:text-${s.color}-700 transition-colors">${s.title}</h3>
          <p class="text-sm text-slate-500 mt-1">${s.desc}</p>
        </div>
        <i class="fas fa-chevron-right text-slate-300 group-hover:text-${s.color}-400 transition-colors mt-2"></i>
      </div>
    </a>`).join('')

  const checklistItems = [
    { done: true, text: '已用 IdP 账号登录工作室' },
    { done: true, text: '已注册应用（获取 client_id）' },
    { done: true, text: '已下载用户登录 SKILL' },
    { done: false, text: '已在自有系统完成端到端登录' },
    { done: false, text: '后端已接入 token 校验 API' },
    { done: false, text: '已接入用户上下文日志 API' },
  ]
  const checklistHtml = checklistItems.map(item => `
    <div class="flex items-center gap-3 py-2">
      <div class="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${item.done ? 'bg-green-500' : 'border-2 border-slate-300'}">
        ${item.done ? '<i class="fas fa-check text-white text-xs"></i>' : ''}
      </div>
      <span class="text-sm ${item.done ? 'text-slate-400 line-through' : 'text-slate-700'}">${item.text}</span>
    </div>`).join('')

  const apiItems = [
    { method: 'GET', path: '/api/userinfo', desc: '获取用户信息', color: 'blue' },
    { method: 'POST', path: '/api/token/introspect', desc: 'Token 校验', color: 'green' },
    { method: 'POST', path: '/api/context-log', desc: '写入用户上下文日志', color: 'purple' },
    { method: 'GET', path: '/api/health', desc: '服务健康检查', color: 'slate' },
  ]
  const apiHtml = apiItems.map(a => `
    <div class="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0">
      <span class="text-xs font-bold px-2 py-0.5 rounded bg-${a.color}-100 text-${a.color}-700 font-mono w-12 text-center">${a.method}</span>
      <code class="text-xs text-slate-600 flex-1 font-mono">${a.path}</code>
      <span class="text-xs text-slate-400">${a.desc}</span>
    </div>`).join('')

  const content = `
  <div class="flex min-h-screen">
    ${sidebarDev('home')}
    <main class="flex-1 p-8 overflow-auto">
      <div class="max-w-4xl">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-slate-800">开发者中心</h1>
          <p class="text-slate-500 mt-1">从工作室获取能力，快速接入统一用户中心</p>
        </div>
        <!-- Stats Bar -->
        <div class="grid grid-cols-3 gap-4 mb-8">
          <div class="card p-4 flex items-center gap-4">
            <div class="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <i class="fas fa-th-large text-indigo-600"></i>
            </div>
            <div>
              <div class="text-2xl font-bold text-slate-800">3</div>
              <div class="text-xs text-slate-500">已注册应用</div>
            </div>
          </div>
          <div class="card p-4 flex items-center gap-4">
            <div class="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <i class="fas fa-bolt text-purple-600"></i>
            </div>
            <div>
              <div class="text-2xl font-bold text-slate-800">4</div>
              <div class="text-xs text-slate-500">可用 SKILL</div>
            </div>
          </div>
          <div class="card p-4 flex items-center gap-4">
            <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <i class="fas fa-plug text-green-600"></i>
            </div>
            <div>
              <div class="text-2xl font-bold text-slate-800">2</div>
              <div class="text-xs text-slate-500">已接入系统</div>
            </div>
          </div>
        </div>
        <!-- Steps -->
        <div class="mb-8">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-slate-800">推荐集成路径</h2>
            <span class="text-xs text-slate-400">按顺序完成 3 步即可首次调通</span>
          </div>
          <div class="grid grid-cols-1 gap-3">
            ${stepsHtml}
          </div>
        </div>
        <!-- Checklist + API Reference -->
        <div class="grid grid-cols-2 gap-6">
          <div class="card p-5">
            <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <i class="fas fa-tasks text-indigo-500"></i> 集成进度
            </h3>
            <div class="divide-y divide-slate-100">
              ${checklistHtml}
            </div>
          </div>
          <div class="card p-5">
            <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <i class="fas fa-plug text-green-500"></i> API 快速参考
            </h3>
            <div>
              ${apiHtml}
            </div>
            <a href="/dev/skill" class="mt-4 text-xs text-blue-600 hover:underline flex items-center gap-1">
              查看完整文档 <i class="fas fa-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    </main>
  </div>`
  return c.html(htmlShell('开发者中心', content))
})

// ===== Route: Register App (Screen 3) =====
app.get('/dev/register-app', (c) => {
  const content = `
  <div class="flex min-h-screen">
    ${sidebarDev('register')}
    <main class="flex-1 p-8 overflow-auto">
      <div class="max-w-2xl">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-2 text-sm text-slate-400 mb-6">
          <a href="/dev" class="hover:text-slate-600">开发者中心</a>
          <i class="fas fa-chevron-right text-xs"></i>
          <span class="text-slate-700 font-medium">注册应用</span>
        </div>
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-slate-800">注册应用</h1>
          <p class="text-slate-500 mt-1">注册后立即生效，获取 client_id 与 client_secret 供后端 API 调用</p>
        </div>
        <!-- Form Card -->
        <div class="card p-6">
          <form id="registerForm" onsubmit="handleSubmit(event)">
            <div class="space-y-5">
              <div>
                <label class="form-label">应用名称 <span class="text-red-500">*</span></label>
                <input type="text" id="appName" placeholder="如：内部 OA 系统、数据平台" class="form-input" required>
                <p class="text-xs text-slate-400 mt-1">建议使用简洁易识别的名称，便于审计时追溯</p>
              </div>
              <div>
                <label class="form-label">应用描述</label>
                <textarea id="appDesc" placeholder="简要描述该应用的用途与集成场景" class="form-input h-20 resize-none"></textarea>
              </div>
              <div>
                <label class="form-label">回调地址（Redirect URI） <span class="text-red-500">*</span></label>
                <input type="url" id="callbackUrl" placeholder="https://your-app.company.com/callback" class="form-input" required>
                <p class="text-xs text-slate-400 mt-1">用户在 IdP 完成登录后的回调地址，需与前端调用时保持一致</p>
              </div>
              <div>
                <label class="form-label">退出登录回调（可选）</label>
                <input type="url" id="logoutUrl" placeholder="https://your-app.company.com/logout/callback" class="form-input">
              </div>
              <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div class="flex items-start gap-3">
                  <i class="fas fa-info-circle text-blue-500 mt-0.5"></i>
                  <div>
                    <p class="text-sm font-medium text-blue-700">注册即生效</p>
                    <p class="text-sm text-blue-600 mt-0.5">应用注册后立即生效（MVP 阶段），系统将自动分配 client_id 与 client_secret，无需等待审批。</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
              <a href="/dev/apps" class="btn-secondary">取消</a>
              <button type="submit" class="btn-primary">
                <i class="fas fa-plus-circle"></i> 注册应用
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
  <!-- Success Modal -->
  <div id="successModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 text-center">
      <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <i class="fas fa-check-circle text-green-500 text-3xl"></i>
      </div>
      <h3 class="text-xl font-bold text-slate-800 mb-2">应用注册成功！</h3>
      <p class="text-slate-500 text-sm mb-6">已自动分配凭证，请妥善保管 client_secret（仅展示一次）</p>
      <div class="bg-slate-50 rounded-xl p-4 text-left space-y-3 mb-6">
        <div>
          <label class="text-xs font-semibold text-slate-400 uppercase">client_id</label>
          <div class="font-mono text-sm text-slate-800 mt-1 bg-white border border-slate-200 rounded px-3 py-1.5" id="clientId">new-app-client-xxxx</div>
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-400 uppercase">client_secret</label>
          <div class="font-mono text-sm text-red-600 mt-1 bg-white border border-red-100 rounded px-3 py-1.5">sk-xxxxxxxxxxxxxxxxxxxxxx</div>
        </div>
      </div>
      <div class="flex gap-3">
        <a href="/dev/apps" class="flex-1 btn-secondary justify-center">查看我的应用</a>
        <a href="/dev/skill" class="flex-1 btn-primary justify-center">获取 SKILL</a>
      </div>
    </div>
  </div>
  <script>
    function handleSubmit(e) {
      e.preventDefault();
      const name = document.getElementById('appName').value;
      const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 20) + '-' + Math.random().toString(36).substring(2, 6);
      document.getElementById('clientId').textContent = id;
      document.getElementById('successModal').classList.remove('hidden');
    }
  </script>`
  return c.html(htmlShell('注册应用', content))
})

// ===== Route: My Apps / SKILL Docs (Screen 4) =====
app.get('/dev/apps', (c) => {
  const appsHtml = mockApps.map(app => `
    <div class="card p-5 hover:shadow-md transition-shadow">
      <div class="flex items-start justify-between">
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <i class="fas fa-cube text-indigo-600"></i>
          </div>
          <div>
            <h3 class="font-semibold text-slate-800">${app.name}</h3>
            <p class="text-sm text-slate-500 mt-0.5">${app.description}</p>
            <div class="flex items-center gap-4 mt-2">
              <span class="font-mono text-xs text-slate-400">client_id: <span class="text-slate-600">${app.clientId}</span></span>
              <span class="text-xs text-slate-400">注册于 ${app.createdAt}</span>
            </div>
          </div>
        </div>
        <span class="tag-active"><i class="fas fa-circle text-xs mr-1"></i>${app.status === 'active' ? '已启用' : '已禁用'}</span>
      </div>
      <div class="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3">
        <button onclick="showSecret('${app.clientId}')" class="btn-secondary text-xs py-1.5">
          <i class="fas fa-key"></i> 查看凭证
        </button>
        <a href="/dev/skill" class="btn-secondary text-xs py-1.5">
          <i class="fas fa-bolt"></i> SKILL 文档
        </a>
        <button class="btn-secondary text-xs py-1.5">
          <i class="fas fa-edit"></i> 编辑
        </button>
      </div>
    </div>`).join('')

  const content = `
  <div class="flex min-h-screen">
    ${sidebarDev('apps')}
    <main class="flex-1 p-8 overflow-auto">
      <div class="max-w-3xl">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-slate-800">我的应用</h1>
            <p class="text-slate-500 mt-1">管理已注册的应用与凭证</p>
          </div>
          <a href="/dev/register-app" class="btn-primary">
            <i class="fas fa-plus"></i> 注册新应用
          </a>
        </div>
        <div class="space-y-4">
          ${appsHtml}
        </div>
      </div>
    </main>
  </div>
  <!-- Secret Modal -->
  <div id="secretModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-800">应用凭证</h3>
        <button onclick="closeSecret()" class="text-slate-400 hover:text-slate-600"><i class="fas fa-times"></i></button>
      </div>
      <div class="space-y-3 bg-slate-50 rounded-xl p-4 mb-4">
        <div>
          <label class="text-xs font-semibold text-slate-400 uppercase">client_id</label>
          <div class="font-mono text-sm text-slate-800 mt-1" id="modalClientId">crm-client-001</div>
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-400 uppercase">client_secret</label>
          <div class="font-mono text-sm text-slate-600 mt-1">sk-•••••••••••••••••••••</div>
        </div>
      </div>
      <div class="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700 mb-4">
        <i class="fas fa-exclamation-triangle mr-1"></i> 请妥善保管 client_secret，不要暴露在前端代码中
      </div>
      <button onclick="closeSecret()" class="w-full btn-secondary justify-center">关闭</button>
    </div>
  </div>
  <script>
    function showSecret(id) {
      document.getElementById('modalClientId').textContent = id;
      document.getElementById('secretModal').classList.remove('hidden');
    }
    function closeSecret() {
      document.getElementById('secretModal').classList.add('hidden');
    }
  </script>`
  return c.html(htmlShell('我的应用', content))
})

// ===== Route: SKILL & Docs (Screen 4b) =====
app.get('/dev/skill', (c) => {
  const skills = [
    {
      id: 'login', icon: 'fa-sign-in-alt', color: 'blue', title: '用户登录 SKILL',
      desc: '前端调起 IdP 登录跳转，后端校验 token 并获取用户信息',
      tags: ['前端 SDK', '后端 API', 'OAuth2'],
      steps: ['前端引入 SDK，调用 redirectToIdP(clientId, redirectUri)', '用户在 IdP 域完成登录后回调', '后端用 client_secret 调 POST /api/token/introspect 校验', '调 GET /api/userinfo 获取用户信息（UID/姓名/类型）'],
    },
    {
      id: 'register', icon: 'fa-user-plus', color: 'green', title: '用户注册 SKILL',
      desc: '外部用户通过手机号或邮箱在 IdP 域完成注册',
      tags: ['前端跳转', 'IdP 页'],
      steps: ['前端调用 redirectToIdP(clientId, redirectUri, mode="register")', '用户在 IdP 注册页填写手机/邮箱+密码', '注册成功后自动分配全局 UID 并回调', '后端同样通过 token 校验接口确认'],
    },
    {
      id: 'change-pwd', icon: 'fa-lock', color: 'amber', title: '改密 SKILL',
      desc: '已登录用户在 IdP 域内安全修改密码',
      tags: ['IdP 域', '会话校验'],
      steps: ['前端调用 redirectToIdP(clientId, redirectUri, mode="change-pwd")', '携带当前会话 token（需已登录）', '用户在 IdP 改密页完成操作', '改密成功后重新颁发 token 并回调'],
    },
    {
      id: 'context-log', icon: 'fa-database', color: 'purple', title: '用户上下文日志 SKILL',
      desc: '接入系统后端按（用户、应用）维度写入上下文日志',
      tags: ['后端 API', 'AI/Agent', '数据仓库'],
      steps: ['无需前端操作；纯后端 HTTP 调用', 'POST /api/context-log，Header 携带 Authorization: Bearer {client_token}', 'Body: { uid, appId, event, payload: {...} }', '系统按（uid, appId）维度存储，供 AI/Agent 与数仓消费'],
    },
  ]

  const skillsHtml = skills.map(s => `
    <div class="card p-5 hover:shadow-md transition-shadow">
      <div class="flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-${s.color}-100 flex items-center justify-center flex-shrink-0">
          <i class="fas ${s.icon} text-${s.color}-600"></i>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between mb-1">
            <h3 class="font-semibold text-slate-800">${s.title}</h3>
            <button onclick="downloadSkill('${s.id}')" class="btn-primary text-xs py-1.5">
              <i class="fas fa-download"></i> 下载 SKILL
            </button>
          </div>
          <p class="text-sm text-slate-500 mb-2">${s.desc}</p>
          <div class="flex flex-wrap gap-1.5 mb-3">
            ${s.tags.map(t => `<span class="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">${t}</span>`).join('')}
          </div>
          <div class="bg-slate-50 rounded-lg p-3">
            <p class="text-xs font-semibold text-slate-500 mb-2">集成步骤：</p>
            <ol class="space-y-1">
              ${s.steps.map((step, i) => `<li class="text-xs text-slate-600 flex gap-2"><span class="text-${s.color}-500 font-bold">${i + 1}.</span>${step}</li>`).join('')}
            </ol>
          </div>
        </div>
      </div>
    </div>`).join('')

  const content = `
  <div class="flex min-h-screen">
    ${sidebarDev('skill')}
    <main class="flex-1 p-8 overflow-auto">
      <div class="max-w-3xl">
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-slate-800">SKILL & 文档</h1>
          <p class="text-slate-500 mt-1">下载 SKILL 并在 Cursor / AI 工具中快速调用，无需手写 OAuth</p>
        </div>
        <!-- SDK Download Banner -->
        <div class="card p-5 mb-6 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                <i class="fas fa-code text-white"></i>
              </div>
              <div>
                <h3 class="font-semibold text-slate-800">前端 SDK</h3>
                <p class="text-sm text-slate-500">统一 IdP 跳转封装，支持登录/注册/改密模式</p>
              </div>
            </div>
            <button onclick="alert('SDK 已开始下载！')" class="btn-primary">
              <i class="fas fa-download"></i> 下载 SDK v1.2.0
            </button>
          </div>
        </div>
        <!-- Skills Grid -->
        <div class="space-y-4">
          ${skillsHtml}
        </div>
        <!-- API Base Info -->
        <div class="card p-5 mt-6">
          <h3 class="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <i class="fas fa-server text-slate-500"></i> API 基础信息
          </h3>
          <div class="space-y-2">
            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold text-slate-400 w-24">Base URL</span>
              <code class="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">https://idp.company.com</code>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold text-slate-400 w-24">Auth</span>
              <code class="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">Authorization: Bearer {client_token}</code>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold text-slate-400 w-24">Content-Type</span>
              <code class="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">application/json</code>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
  <script>
    function downloadSkill(id) {
      const names = { login: '用户登录', register: '用户注册', 'change-pwd': '改密', 'context-log': '上下文日志' };
      alert('正在下载：' + names[id] + ' SKILL.md');
    }
  </script>`
  return c.html(htmlShell('SKILL & 文档', content))
})

// ===== Route: Ops Users (Screen 5) =====
app.get('/ops/users', (c) => {
  const userRows = mockUsers.map(u => `
    <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td class="table-td">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full ${u.type === 'internal' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'} flex items-center justify-center font-bold text-sm flex-shrink-0">
            ${u.name.charAt(0)}
          </div>
          <div>
            <div class="font-medium text-slate-800">${u.name}</div>
            <div class="text-xs text-slate-400 font-mono">${u.uid}</div>
          </div>
        </div>
      </td>
      <td class="table-td text-slate-500">${u.email || u.phone}</td>
      <td class="table-td">
        <span class="${u.type === 'internal' ? 'tag-internal' : 'tag-external'}">
          ${u.type === 'internal' ? '<i class="fas fa-building mr-1"></i>内部' : '<i class="fas fa-globe mr-1"></i>外部'}
        </span>
      </td>
      <td class="table-td">${u.dept || '-'}</td>
      <td class="table-td">
        <span class="${u.status === 'active' ? 'tag-active' : 'tag-disabled'}">
          <i class="fas fa-circle text-xs mr-1"></i>${u.status === 'active' ? '正常' : '已禁用'}
        </span>
      </td>
      <td class="table-td text-slate-400">${u.createdAt}</td>
      <td class="table-td">
        ${u.type === 'external' ? (u.status === 'active' 
          ? `<button onclick="confirmDisable(${u.id}, '${u.name}')" class="text-xs text-red-600 hover:text-red-700 font-medium hover:bg-red-50 px-2 py-1 rounded transition-colors"><i class="fas fa-ban mr-1"></i>禁用</button>`
          : `<button onclick="enableUser(${u.id}, '${u.name}')" class="text-xs text-green-600 hover:text-green-700 font-medium hover:bg-green-50 px-2 py-1 rounded transition-colors"><i class="fas fa-check-circle mr-1"></i>恢复</button>`
        ) : '<span class="text-xs text-slate-300">OA 管理</span>'}
      </td>
    </tr>`).join('')

  const content = `
  <div class="flex min-h-screen">
    ${sidebarOps('users')}
    <main class="flex-1 p-8 overflow-auto">
      <div class="max-w-6xl">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-slate-800">用户列表</h1>
            <p class="text-slate-500 mt-1">共 ${mockUsers.length} 位用户 · 内部 ${mockUsers.filter(u=>u.type==='internal').length} · 外部 ${mockUsers.filter(u=>u.type==='external').length}</p>
          </div>
          <a href="/ops/audit" class="btn-secondary">
            <i class="fas fa-clipboard-list"></i> 查看审计日志
          </a>
        </div>
        <!-- Filters -->
        <div class="card p-4 mb-4 flex items-center gap-4 flex-wrap">
          <div class="relative flex-1 min-w-48">
            <i class="fas fa-search absolute left-3 top-2.5 text-slate-400 text-sm"></i>
            <input type="text" placeholder="搜索姓名、UID、邮箱..." class="form-input pl-9">
          </div>
          <select class="form-input w-32">
            <option>全部类型</option>
            <option>内部用户</option>
            <option>外部用户</option>
          </select>
          <select class="form-input w-32">
            <option>全部状态</option>
            <option>正常</option>
            <option>已禁用</option>
          </select>
          <button class="btn-secondary">
            <i class="fas fa-filter"></i> 筛选
          </button>
        </div>
        <!-- Table -->
        <div class="card overflow-hidden">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="table-th">用户</th>
                <th class="table-th">联系方式</th>
                <th class="table-th">类型</th>
                <th class="table-th">部门</th>
                <th class="table-th">状态</th>
                <th class="table-th">注册时间</th>
                <th class="table-th">操作</th>
              </tr>
            </thead>
            <tbody id="userTableBody">
              ${userRows}
            </tbody>
          </table>
          <!-- Pagination -->
          <div class="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
            <span class="text-sm text-slate-500">显示 1-${mockUsers.length} 共 ${mockUsers.length} 条</span>
            <div class="flex gap-1">
              <button class="px-3 py-1 text-sm border border-slate-200 rounded hover:bg-slate-100 text-slate-400">上一页</button>
              <button class="px-3 py-1 text-sm border border-blue-600 bg-blue-600 text-white rounded">1</button>
              <button class="px-3 py-1 text-sm border border-slate-200 rounded hover:bg-slate-100 text-slate-400">下一页</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
  <!-- Disable Confirm Modal (Screen 6) -->
  <div id="disableModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
      <div class="flex items-center gap-3 mb-4">
        <div class="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
          <i class="fas fa-ban text-red-500"></i>
        </div>
        <div>
          <h3 class="font-bold text-slate-800">确认禁用用户</h3>
          <p class="text-sm text-slate-500" id="disableTargetName">Bob</p>
        </div>
      </div>
      <p class="text-sm text-slate-600 mb-2">禁用后该用户将：</p>
      <ul class="text-sm text-slate-600 space-y-1 mb-5 ml-4">
        <li class="flex items-center gap-2"><i class="fas fa-times-circle text-red-400 text-xs"></i> 无法登录所有接入的业务系统</li>
        <li class="flex items-center gap-2"><i class="fas fa-times-circle text-red-400 text-xs"></i> 当前会话立即失效</li>
        <li class="flex items-center gap-2"><i class="fas fa-info-circle text-blue-400 text-xs"></i> 操作将记录在审计日志中</li>
      </ul>
      <div class="flex gap-3">
        <button onclick="closeDisable()" class="flex-1 btn-secondary justify-center">取消</button>
        <button onclick="doDisable()" class="flex-1 btn-danger justify-center">
          <i class="fas fa-ban"></i> 确认禁用
        </button>
      </div>
    </div>
  </div>
  <!-- Toast -->
  <div id="toast" class="hidden fixed bottom-6 right-6 z-50 bg-slate-800 text-white text-sm px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
    <i class="fas fa-check-circle text-green-400"></i>
    <span id="toastMsg">操作成功</span>
  </div>
  <script>
    let targetId = null;
    function confirmDisable(id, name) {
      targetId = id;
      document.getElementById('disableTargetName').textContent = name + '（外部用户）';
      document.getElementById('disableModal').classList.remove('hidden');
    }
    function closeDisable() {
      document.getElementById('disableModal').classList.add('hidden');
    }
    function doDisable() {
      closeDisable();
      showToast('已禁用用户，操作已记录至审计日志');
      // Update row visually
      const rows = document.querySelectorAll('#userTableBody tr');
      rows.forEach(row => {
        const ops = row.querySelector('button');
        if (ops && ops.textContent.includes('禁用') && targetId) {
          ops.outerHTML = '<button onclick="enableUser(' + targetId + ')" style="font-size:0.75rem;color:#16a34a;font-weight:500;padding:4px 8px;border-radius:4px;border:none;background:transparent;cursor:pointer;"><i class="fas fa-check-circle"></i> \u6062\u590d</button>';
          const statusCell = row.cells[4];
          statusCell.innerHTML = '<span class="tag-disabled"><i class="fas fa-circle text-xs mr-1"></i>已禁用</span>';
          targetId = null;
        }
      });
    }
    function enableUser(id) {
      showToast('\u5df2\u6062\u590d\u7528\u6237\uff0c\u64cd\u4f5c\u5df2\u8bb0\u5f55');
    }
    function showToast(msg) {
      const t = document.getElementById('toast');
      document.getElementById('toastMsg').textContent = msg;
      t.classList.remove('hidden');
      setTimeout(() => t.classList.add('hidden'), 3000);
    }
  </script>`
  return c.html(htmlShell('用户列表', content))
})

// ===== Route: Audit Log (Screen 7) =====
app.get('/ops/audit', (c) => {
  const typeColors: Record<string, string> = {
    user_disable: 'red', user_enable: 'green', role_assign: 'purple',
    app_register: 'blue', skill_download: 'indigo', user_view: 'slate'
  }
  const typeLabels: Record<string, string> = {
    user_disable: '禁用用户', user_enable: '恢复用户', role_assign: '角色分配',
    app_register: '注册应用', skill_download: '下载 SKILL', user_view: '查看用户'
  }

  const logRows = mockAuditLogs.map(log => `
    <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td class="table-td">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-${typeColors[log.type] || 'slate'}-100 text-${typeColors[log.type] || 'slate'}-700">
          ${typeLabels[log.type] || log.type}
        </span>
      </td>
      <td class="table-td font-medium text-slate-700">${log.operator}</td>
      <td class="table-td text-slate-600">${log.target}</td>
      <td class="table-td font-mono text-xs text-slate-400">${log.ip}</td>
      <td class="table-td text-slate-500">${log.time}</td>
    </tr>`).join('')

  const content = `
  <div class="flex min-h-screen">
    ${sidebarOps('audit')}
    <main class="flex-1 p-8 overflow-auto">
      <div class="max-w-5xl">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-slate-800">操作审计</h1>
            <p class="text-slate-500 mt-1">工作室内所有可审计操作的完整记录</p>
          </div>
          <button onclick="alert('审计日志已导出为 CSV')" class="btn-primary">
            <i class="fas fa-download"></i> 导出日志
          </button>
        </div>
        <!-- Filters -->
        <div class="card p-4 mb-4 flex items-center gap-4 flex-wrap">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium text-slate-600">时间范围</label>
            <input type="date" value="2026-02-01" class="form-input w-36">
            <span class="text-slate-400">至</span>
            <input type="date" value="2026-02-28" class="form-input w-36">
          </div>
          <select class="form-input w-36">
            <option>全部操作类型</option>
            <option>禁用用户</option>
            <option>恢复用户</option>
            <option>角色分配</option>
            <option>注册应用</option>
            <option>下载 SKILL</option>
          </select>
          <div class="relative">
            <i class="fas fa-search absolute left-3 top-2.5 text-slate-400 text-sm"></i>
            <input type="text" placeholder="搜索操作人或对象..." class="form-input pl-9 w-48">
          </div>
          <button class="btn-primary">
            <i class="fas fa-search"></i> 查询
          </button>
        </div>
        <!-- Summary Cards -->
        <div class="grid grid-cols-4 gap-4 mb-4">
          ${[
            { icon: 'fa-shield-alt', color: 'blue', count: '8', label: '今日操作' },
            { icon: 'fa-ban', color: 'red', count: '1', label: '禁用操作' },
            { icon: 'fa-user-tag', color: 'purple', count: '2', label: '角色分配' },
            { icon: 'fa-cube', color: 'green', count: '2', label: '应用注册' },
          ].map(s => `
          <div class="card p-4 flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-${s.color}-100 flex items-center justify-center flex-shrink-0">
              <i class="fas ${s.icon} text-${s.color}-600 text-sm"></i>
            </div>
            <div>
              <div class="text-xl font-bold text-slate-800">${s.count}</div>
              <div class="text-xs text-slate-500">${s.label}</div>
            </div>
          </div>`).join('')}
        </div>
        <!-- Table -->
        <div class="card overflow-hidden">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="table-th">操作类型</th>
                <th class="table-th">操作人</th>
                <th class="table-th">操作对象</th>
                <th class="table-th">IP 地址</th>
                <th class="table-th">操作时间</th>
              </tr>
            </thead>
            <tbody>
              ${logRows}
            </tbody>
          </table>
          <div class="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
            <span class="text-sm text-slate-500">共 ${mockAuditLogs.length} 条记录</span>
            <div class="flex gap-1">
              <button class="px-3 py-1 text-sm border border-slate-200 rounded hover:bg-slate-100 text-slate-400">上一页</button>
              <button class="px-3 py-1 text-sm border border-blue-600 bg-blue-600 text-white rounded">1</button>
              <button class="px-3 py-1 text-sm border border-slate-200 rounded hover:bg-slate-100 text-slate-400">下一页</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>`
  return c.html(htmlShell('操作审计', content))
})

// ===== Route: IdP Login/Register/Change-pwd (Screen 8) =====
app.get('/idp/:mode?', (c) => {
  const mode = c.req.param('mode') || 'login'
  const modes: Record<string, { title: string; desc: string; color: string }> = {
    login: { title: '登录', desc: '使用统一账号登录', color: 'blue' },
    register: { title: '注册', desc: '注册新账号', color: 'green' },
    'change-pwd': { title: '修改密码', desc: '安全修改您的密码', color: 'amber' },
  }
  const current = modes[mode] || modes['login']

  const formFields: Record<string, string> = {
    login: `
      <div>
        <label class="form-label">账号 / 邮箱 / 手机号</label>
        <input type="text" placeholder="请输入账号" class="form-input" value="user@company.com">
      </div>
      <div>
        <label class="form-label">密码</label>
        <input type="password" placeholder="请输入密码" class="form-input" value="••••••••">
      </div>
      <div class="flex items-center justify-between">
        <label class="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" class="rounded" checked> 记住登录
        </label>
        <a href="/idp/change-pwd" class="text-sm text-blue-600 hover:underline">忘记密码？</a>
      </div>`,
    register: `
      <div>
        <label class="form-label">手机号 / 邮箱</label>
        <input type="text" placeholder="请输入手机号或邮箱" class="form-input">
      </div>
      <div>
        <label class="form-label">验证码</label>
        <div class="flex gap-2">
          <input type="text" placeholder="6 位验证码" class="form-input flex-1">
          <button type="button" class="btn-secondary whitespace-nowrap">发送验证码</button>
        </div>
      </div>
      <div>
        <label class="form-label">设置密码</label>
        <input type="password" placeholder="8位以上，含字母和数字" class="form-input">
      </div>
      <div>
        <label class="form-label">确认密码</label>
        <input type="password" placeholder="再次输入密码" class="form-input">
      </div>`,
    'change-pwd': `
      <div>
        <label class="form-label">当前密码</label>
        <input type="password" placeholder="请输入当前密码" class="form-input">
      </div>
      <div>
        <label class="form-label">新密码</label>
        <input type="password" placeholder="8位以上，含字母和数字" class="form-input">
      </div>
      <div>
        <label class="form-label">确认新密码</label>
        <input type="password" placeholder="再次输入新密码" class="form-input">
      </div>`,
  }

  const bottomLinks: Record<string, string> = {
    login: `<p class="text-sm text-slate-500">还没有账号？<a href="/idp/register" class="text-blue-600 hover:underline font-medium">立即注册</a></p>`,
    register: `<p class="text-sm text-slate-500">已有账号？<a href="/idp/login" class="text-blue-600 hover:underline font-medium">返回登录</a></p>`,
    'change-pwd': `<p class="text-sm text-slate-500">返回<a href="/idp/login" class="text-blue-600 hover:underline font-medium ml-1">登录页</a></p>`,
  }

  const content = `
  <div class="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-4">
    <!-- Mode Tabs (for demo) -->
    <div class="absolute top-6 left-1/2 -translate-x-1/2 flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-slate-200">
      <a href="/idp/login" class="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${mode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700'}">登录</a>
      <a href="/idp/register" class="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${mode === 'register' ? 'bg-green-600 text-white' : 'text-slate-500 hover:text-slate-700'}">注册</a>
      <a href="/idp/change-pwd" class="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${mode === 'change-pwd' ? 'bg-amber-500 text-white' : 'text-slate-500 hover:text-slate-700'}">改密</a>
    </div>
    <div class="w-full max-w-sm">
      <!-- Brand -->
      <div class="text-center mb-6">
        <div class="inline-flex items-center justify-center w-12 h-12 bg-${current.color}-600 rounded-xl shadow-md mb-3">
          <i class="fas fa-shield-alt text-white text-lg"></i>
        </div>
        <h1 class="text-xl font-bold text-slate-800">UserAccount Studio</h1>
        <p class="text-slate-400 text-xs mt-0.5">统一身份认证中心 · IdP</p>
      </div>
      <!-- Form Card -->
      <div class="bg-white rounded-2xl shadow-xl p-7">
        <h2 class="text-xl font-bold text-slate-800 mb-1">${current.title}</h2>
        <p class="text-slate-400 text-sm mb-5">${current.desc}</p>
        <form onsubmit="handleIdpSubmit(event, '${mode}')" class="space-y-4">
          ${formFields[mode] || formFields['login']}
          <div id="idpError" class="hidden bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
            <i class="fas fa-exclamation-circle mr-2"></i><span id="idpErrorMsg">操作失败，请检查输入</span>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-lg font-semibold text-white bg-${current.color}-600 hover:bg-${current.color}-700 transition-colors flex items-center justify-center gap-2 mt-2">
            <i class="fas ${mode === 'login' ? 'fa-sign-in-alt' : mode === 'register' ? 'fa-user-plus' : 'fa-key'}"></i>
            ${current.title}
          </button>
        </form>
        <div class="text-center mt-5">
          ${bottomLinks[mode] || bottomLinks['login']}
        </div>
      </div>
      <!-- Security Notice -->
      <div class="mt-4 text-center">
        <p class="text-xs text-slate-400">
          <i class="fas fa-lock mr-1"></i> 安全连接 · 密码不会发送至第三方站点
        </p>
      </div>
      <!-- Iframe notice -->
      <div class="mt-2 text-center">
        <p class="text-xs text-slate-300">仅通过跳转或 IdP 域 iframe 提供</p>
      </div>
    </div>
  </div>
  <script>
    function handleIdpSubmit(e, mode) {
      e.preventDefault();
      if (mode === 'login') {
        window.location.href = '/';
      } else if (mode === 'register') {
        alert('注册成功！已分配全局 UID，即将跳转至登录页');
        window.location.href = '/idp/login';
      } else {
        alert('密码修改成功！');
        window.location.href = '/idp/login';
      }
    }
  </script>`
  return c.html(htmlShell(current.title, content))
})

// ===== API Routes =====
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', service: 'UserAccountStudio', timestamp: new Date().toISOString() })
})

app.get('/api/users', (c) => {
  return c.json({ users: mockUsers, total: mockUsers.length })
})

app.get('/api/apps', (c) => {
  return c.json({ apps: mockApps, total: mockApps.length })
})

app.get('/api/audit', (c) => {
  return c.json({ logs: mockAuditLogs, total: mockAuditLogs.length })
})

app.post('/api/token/introspect', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  return c.json({ active: true, uid: 'uid_001', email: 'user@company.com', type: 'internal', exp: Date.now() + 3600000 })
})

app.get('/api/userinfo', (c) => {
  return c.json({ uid: 'uid_001', name: '张三', email: 'zhangsan@company.com', type: 'internal', dept: '技术部' })
})

app.post('/api/context-log', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  return c.json({ success: true, logId: 'log_' + Math.random().toString(36).substring(2, 10), timestamp: new Date().toISOString() })
})

export default app
