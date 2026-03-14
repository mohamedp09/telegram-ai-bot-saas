import http from 'http';
import url from 'url';
import { config } from '../config';
import * as db from '../db/queries';
import { getAdminHtml } from './html';

function parseBody(req: http.IncomingMessage): Promise<Record<string, string>> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      const params: Record<string, string> = {};
      if (req.headers['content-type']?.includes('application/x-www-form-urlencoded')) {
        for (const pair of body.split('&')) {
          const [k, v] = pair.split('=').map((s) => decodeURIComponent(s.replace(/\+/g, ' ')));
          if (k && v !== undefined) params[k] = v;
        }
      }
      resolve(params);
    });
  });
}

function requireAuth(req: http.IncomingMessage): boolean {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    return token === config.adminPassword;
  }
  const parsed = url.parse(req.url!, true);
  const token = parsed.query?.token as string | undefined;
  return token === config.adminPassword;
}

export function startAdminServer(): void {
  const server = http.createServer(async (req, res) => {
    const parsed = url.parse(req.url!, true);
    const pathname = parsed.pathname ?? '/';
    const method = req.method ?? 'GET';

    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    // Login page
    if (pathname === '/login') {
      if (method === 'GET') {
        res.writeHead(200);
        res.end(getAdminHtml({ loginRequired: true }));
        return;
      }
      if (method === 'POST') {
        const body = await parseBody(req);
        const password = body.password ?? '';
        if (password === config.adminPassword) {
          res.writeHead(302, {
            Location: `/?token=${encodeURIComponent(config.adminPassword)}`,
            'Set-Cookie': `admin_token=${config.adminPassword}; Path=/; HttpOnly; Max-Age=86400`,
          });
          res.end();
          return;
        }
        res.writeHead(200);
        res.end(getAdminHtml({ loginFailed: true }));
        return;
      }
    }

    const cookieToken = req.headers.cookie?.split(';').find((c) => c.trim().startsWith('admin_token='))?.split('=')[1]?.trim();
    const queryToken = parsed.query?.token as string | undefined;
    const isAuth = cookieToken === config.adminPassword || queryToken === config.adminPassword || (req.headers.authorization === `Bearer ${config.adminPassword}`);

    if (!isAuth && pathname !== '/login') {
      if (pathname.startsWith('/api/')) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unauthorized' }));
        return;
      }
      res.writeHead(200);
      res.end(getAdminHtml({ loginRequired: true }));
      return;
    }

    // API: stats
    if (pathname === '/api/stats' && method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        totalUsers: db.getTotalUsers(),
        messagesToday: db.getMessagesToday(),
        totalMessages: db.getTotalMessages(),
      }));
      return;
    }

    // API: banned users
    if (pathname === '/api/banned' && method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ banned: db.getBannedUsers() }));
      return;
    }

    if (pathname === '/api/banned' && method === 'POST') {
      const body = await parseBody(req);
      const userId = body.user_id;
      if (userId) {
        db.unbanUser(parseInt(userId, 10));
      }
      const redirectUrl = isAuth ? '/' + (parsed.search || '') : '/login';
      res.writeHead(302, { Location: redirectUrl });
      res.end();
      return;
    }

    // API: system prompt
    if (pathname === '/api/prompt' && method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      const prompt = db.getConfig('system_prompt') ?? config.systemPrompt;
      res.end(JSON.stringify({ prompt }));
      return;
    }

    if (pathname === '/api/prompt' && method === 'POST') {
      const body = await parseBody(req);
      const prompt = body.prompt ?? '';
      db.setConfig('system_prompt', prompt);
      res.writeHead(302, { Location: '/' + (parsed.search || '') });
      res.end();
      return;
    }

    // API: recent conversations
    if (pathname === '/api/conversations' && method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      const limit = parseInt(String(parsed.query?.limit ?? 20), 10) || 20;
      res.end(JSON.stringify({ conversations: db.getRecentConversations(limit) }));
      return;
    }

    // Dashboard HTML
    if (pathname === '/' || pathname === '/index.html') {
      res.writeHead(200);
      res.end(getAdminHtml({ token: config.adminPassword }));
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Admin panel port ${config.adminPort} in use. Set ADMIN_PORT in .env to use another port. Bot is still running.`);
    } else {
      console.error('Admin server error:', err.message);
    }
  });
  server.listen(config.adminPort, '127.0.0.1', () => {
    console.log(`Admin panel: http://127.0.0.1:${config.adminPort}`);
  });
}
