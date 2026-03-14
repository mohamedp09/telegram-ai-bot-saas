interface AdminHtmlOptions {
  loginRequired?: boolean;
  loginFailed?: boolean;
  token?: string;
}

export function getAdminHtml(opts: AdminHtmlOptions = {}): string {
  const { loginRequired, loginFailed, token } = opts;
  const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';

  if (loginRequired) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Login — Telegram AI Bot</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #0f0f12; color: #e4e4e7; }
    .card { background: #18181b; border-radius: 12px; padding: 2rem; width: 100%; max-width: 360px; border: 1px solid #27272a; }
    h1 { margin: 0 0 1.5rem; font-size: 1.25rem; font-weight: 600; }
    label { display: block; margin-bottom: 0.5rem; font-size: 0.875rem; color: #a1a1aa; }
    input[type="password"] { width: 100%; padding: 0.75rem 1rem; border-radius: 8px; border: 1px solid #3f3f46; background: #27272a; color: #fff; font-size: 1rem; margin-bottom: 1rem; }
    input:focus { outline: none; border-color: #6366f1; }
    button { width: 100%; padding: 0.75rem; border-radius: 8px; border: none; background: #6366f1; color: #fff; font-size: 1rem; font-weight: 500; cursor: pointer; }
    button:hover { background: #4f46e5; }
    .error { color: #f87171; font-size: 0.875rem; margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🔐 Admin Login</h1>
    ${loginFailed ? '<p class="error">Invalid password. Try again.</p>' : ''}
    <form method="post" action="/login">
      <label for="password">Password</label>
      <input type="password" id="password" name="password" placeholder="Admin password" required autofocus>
      <button type="submit">Log in</button>
    </form>
  </div>
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin — Telegram AI Bot</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; background: #0f0f12; color: #e4e4e7; padding: 1.5rem; }
    a { color: #818cf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 900px; margin: 0 auto; }
    h1 { font-size: 1.5rem; margin-bottom: 1.5rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .stat { background: #18181b; border: 1px solid #27272a; border-radius: 10px; padding: 1.25rem; }
    .stat .value { font-size: 1.75rem; font-weight: 700; color: #fff; }
    .stat .label { font-size: 0.875rem; color: #71717a; margin-top: 0.25rem; }
    section { background: #18181b; border: 1px solid #27272a; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem; }
    section h2 { font-size: 1rem; margin: 0 0 1rem; color: #a1a1aa; font-weight: 600; }
    textarea { width: 100%; min-height: 120px; padding: 0.75rem; border-radius: 8px; border: 1px solid #3f3f46; background: #27272a; color: #fff; font-family: inherit; font-size: 0.875rem; resize: vertical; }
    textarea:focus { outline: none; border-color: #6366f1; }
    button, .btn { display: inline-block; padding: 0.5rem 1rem; border-radius: 8px; border: none; background: #6366f1; color: #fff; font-size: 0.875rem; font-weight: 500; cursor: pointer; text-align: center; }
    button:hover, .btn:hover { background: #4f46e5; }
    .btn-small { padding: 0.35rem 0.75rem; font-size: 0.8rem; }
    table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
    th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid #27272a; }
    th { color: #71717a; font-weight: 500; }
    .conv-list { max-height: 320px; overflow-y: auto; }
    .conv-item { padding: 0.75rem; border-bottom: 1px solid #27272a; font-size: 0.875rem; }
    .conv-item:last-child { border-bottom: none; }
    .conv-item .meta { color: #71717a; font-size: 0.8rem; margin-bottom: 0.25rem; }
    .conv-item .msg { color: #a1a1aa; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
    .empty { color: #71717a; font-size: 0.875rem; padding: 1rem 0; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>🤖 Telegram AI Bot — Admin</h1>
    <div class="grid" id="stats">
      <div class="stat"><div class="value" id="totalUsers">—</div><div class="label">Total users</div></div>
      <div class="stat"><div class="value" id="messagesToday">—</div><div class="label">Messages today</div></div>
      <div class="stat"><div class="value" id="totalMessages">—</div><div class="label">Total messages</div></div>
    </div>
    <section>
      <h2>System prompt (AI personality)</h2>
      <form id="promptForm">
        <textarea id="prompt" name="prompt" placeholder="You are a helpful assistant..."></textarea>
        <div style="margin-top: 0.75rem;"><button type="submit">Save prompt</button></div>
      </form>
    </section>
    <section>
      <h2>Banned users</h2>
      <div id="bannedList"><span class="empty">Loading…</span></div>
    </section>
    <section>
      <h2>Recent conversations</h2>
      <div id="conversations" class="conv-list"><span class="empty">Loading…</span></div>
    </section>
  </div>
  <script>
    const urlParams = new URLSearchParams(location.search);
    const token = urlParams.get('token') || '${(token || '').replace(/'/g, "\\'")}';
    const q = () => token ? ('?token=' + encodeURIComponent(token)) : '';
    async function api(path, opts = {}) {
      const r = await fetch(path + q(), { ...opts, credentials: 'same-origin' });
      if (r.status === 401) { location.href = '/login'; return; }
      return r.json();
    }
    async function loadStats() {
      const d = await api('/api/stats');
      if (d) {
        document.getElementById('totalUsers').textContent = d.totalUsers ?? '—';
        document.getElementById('messagesToday').textContent = d.messagesToday ?? '—';
        document.getElementById('totalMessages').textContent = d.totalMessages ?? '—';
      }
    }
    async function loadPrompt() {
      const d = await api('/api/prompt');
      if (d && document.getElementById('prompt')) document.getElementById('prompt').value = d.prompt || '';
    }
    async function loadBanned() {
      const d = await api('/api/banned');
      const el = document.getElementById('bannedList');
      if (!d || !el) return;
      if (!d.banned || d.banned.length === 0) { el.innerHTML = '<span class="empty">No banned users</span>'; return; }
      el.innerHTML = '<table><thead><tr><th>User ID</th><th>Banned at</th><th></th></tr></thead><tbody>' +
        d.banned.map(b => {
          const date = new Date(b.banned_at * 1000).toLocaleString();
          return '<tr><td>' + b.user_id + '</td><td>' + date + '</td><td><form method="post" action="/api/banned' + q() + '" style="display:inline"><input type="hidden" name="user_id" value="' + b.user_id + '"><button type="submit" class="btn btn-small">Unban</button></form></td></tr>';
        }).join('') + '</tbody></table>';
    }
    async function loadConversations() {
      const d = await api('/api/conversations');
      const el = document.getElementById('conversations');
      if (!d || !el) return;
      if (!d.conversations || d.conversations.length === 0) { el.innerHTML = '<span class="empty">No conversations yet</span>'; return; }
      el.innerHTML = d.conversations.map(c => {
        const date = new Date(c.created_at * 1000).toLocaleString();
        const msg = (c.last_message || '').replace(/</g, '&lt;').substring(0, 120);
        return '<div class="conv-item"><div class="meta">User ' + c.user_id + (c.username ? ' @' + c.username : '') + ' · ' + date + '</div><div class="msg">' + msg + '</div></div>';
      }).join('');
    }
    document.getElementById('promptForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const prompt = document.getElementById('prompt').value;
      await fetch('/api/prompt' + q(), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'prompt=' + encodeURIComponent(prompt) });
      loadPrompt();
    });
    loadStats(); loadPrompt(); loadBanned(); loadConversations();
    setInterval(loadStats, 60000);
  </script>
</body>
</html>`;
}
