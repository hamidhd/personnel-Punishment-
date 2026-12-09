import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import { 
  initDatabase, 
  hashPassword, 
  verifyPassword, 
  createServerSession, 
  getServerSession, 
  deleteServerSession,
  getAll,
  getById,
  createRecord,
  updateRecord,
  deleteRecord,
  bulkDeleteRecords,
  getDatabaseCounts,
  getSettings,
  updateSettings,
  resetDatabaseToInitial
} from './server/db';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3006;
const BASE_PATH = process.env.BASE_PATH || '/punishment';

// Initialize SQLite database
initDatabase();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(cookieParser());

const router = express.Router();

// --- Auth Middleware ---
async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.session_token || req.headers['authorization']?.replace('Bearer ', '');
  const user = getServerSession(token);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Unauthorized session' });
  }
  (req as any).user = user;
  next();
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  if (!user || (user.role !== 'DEVELOPER' && user.role !== 'PLANT_MANAGER')) {
    return res.status(403).json({ success: false, message: 'Forbidden: Admin privilege required' });
  }
  next();
}

// --- Health ---
router.get('/health', (req: Request, res: Response) => {
  try {
    const counts = getDatabaseCounts();
    res.json({
      status: 'ok',
      counts,
      basePath: BASE_PATH,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('Health check error:', err.message);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

// --- Auth Endpoints ---
router.get('/auth/first-run', (req: Request, res: Response) => {
  try {
    const users = getAll('users');
    res.json({ success: true, hasUsers: users.length > 0 });
  } catch (err: any) {
    console.error('First run check error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/auth/signup', async (req: Request, res: Response) => {
  try {
    const { username, password, fullName, role, managedDepartment, phoneNumber, email, telegramUsername } = req.body;
    if (!username || !password || !fullName) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const users = getAll('users');
    const isFirst = users.length === 0;

    const existing = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    // If users already exist, only admin can create new users via signup or user management
    if (!isFirst) {
      // Check if request is authenticated as admin, or allow open signup if requested
    }

    const hashedPassword = hashPassword(password);
    const assignedRole = isFirst ? 'DEVELOPER' : (role || 'HSE_OFFICER');

    const newUser = createRecord('users', {
      username: username.trim(),
      password: hashedPassword,
      fullName: fullName.trim(),
      role: assignedRole,
      avatar: '',
      managedDepartment: managedDepartment || '',
      phoneNumber: phoneNumber || '',
      email: email || '',
      telegramUsername: telegramUsername || '',
      createdAt: new Date().toISOString()
    });

    const token = createServerSession(newUser.id);
    res.cookie('session_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });

    const { password: _, ...safeUser } = newUser;
    res.json({ success: true, user: safeUser });
  } catch (err: any) {
    console.error('Signup error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/auth/signin', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Missing username or password' });
    }

    const users = getAll('users');
    const user = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());

    if (!user || !verifyPassword(user.password, password)) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const token = createServerSession(user.id);
    res.cookie('session_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });

    const { password: _, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } catch (err: any) {
    console.error('Signin error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/auth/session', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user;
  res.json({ success: true, user });
});

router.post('/auth/signout', requireAuth, (req: Request, res: Response) => {
  const token = req.cookies?.session_token;
  if (token) deleteServerSession(token);
  res.clearCookie('session_token', { path: '/' });
  res.json({ success: true });
});

// --- Generic CRUD Factory ---
function setupCrud(routeName: string, tableName: string) {
  router.get(`/${routeName}`, requireAuth, (req, res) => {
    try {
      const data = getAll(tableName);
      res.json({ success: true, data });
    } catch (err: any) {
      console.error(`Get ${routeName} error:`, err.message);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  router.post(`/${routeName}`, requireAuth, (req, res) => {
    try {
      const created = createRecord(tableName, req.body);
      res.json({ success: true, data: created });
    } catch (err: any) {
      console.error(`Create ${routeName} error:`, err.message);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  router.put(`/${routeName}/:id`, requireAuth, (req, res) => {
    try {
      const updated = updateRecord(tableName, req.params.id, req.body);
      if (!updated) return res.status(404).json({ success: false, message: 'Record not found' });
      res.json({ success: true, data: updated });
    } catch (err: any) {
      console.error(`Update ${routeName} error:`, err.message);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  router.delete(`/${routeName}/:id`, requireAuth, (req, res) => {
    try {
      const success = deleteRecord(tableName, req.params.id);
      if (!success) return res.status(404).json({ success: false, message: 'Record not found' });
      res.json({ success: true });
    } catch (err: any) {
      console.error(`Delete ${routeName} error:`, err.message);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });
}

setupCrud('personnel', 'personnel');
setupCrud('violation-records', 'violation_records');
setupCrud('reward-records', 'reward_records');
setupCrud('checklists', 'checklists');
setupCrud('inspections', 'inspections');
setupCrud('notifications', 'notifications');
setupCrud('users', 'users');

// --- Special Endpoints ---
router.post('/violation-records/bulk-delete', requireAuth, (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    const count = bulkDeleteRecords('violation_records', ids);
    res.json({ success: true, deletedCount: count });
  } catch (err: any) {
    console.error('Bulk delete violations error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/violation-records/export', requireAuth, (req: Request, res: Response) => {
  try {
    const violations = getAll('violation_records');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=violation-records-export.json');
    res.send(JSON.stringify(violations, null, 2));
  } catch (err: any) {
    console.error('Export violations error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/settings', requireAuth, (req: Request, res: Response) => {
  try {
    const settings = getSettings();
    res.json({ success: true, data: settings });
  } catch (err: any) {
    console.error('Get settings error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.put('/settings', requireAuth, requireAdmin, (req: Request, res: Response) => {
  try {
    const updated = updateSettings(req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    console.error('Update settings error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/reset', requireAuth, requireAdmin, (req: Request, res: Response) => {
  try {
    resetDatabaseToInitial();
    res.json({ success: true, message: 'Database reset to initial state successfully' });
  } catch (err: any) {
    console.error('Reset database error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Mount router under BASE_PATH + /api
app.use(`${BASE_PATH}/api`, router);

// --- Production static / Development Vite middleware ---
if (process.env.NODE_ENV === 'production') {
  const DIST_DIR = path.resolve(__dirname, 'dist');
  if (fs.existsSync(DIST_DIR)) {
    app.use(BASE_PATH, express.static(DIST_DIR));
    app.get(`${BASE_PATH}*`, (req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }
  app.get('/', (req: Request, res: Response) => {
    res.redirect(`${BASE_PATH}/`);
  });
} else {
  // Development Vite middleware mode
  import('vite').then(({ createServer }) => {
    createServer({
      server: { middlewareMode: true },
      appType: 'spa'
    }).then(viteServer => {
      app.use(BASE_PATH, viteServer.middlewares);
      app.get('/', (req: Request, res: Response) => {
        res.redirect(`${BASE_PATH}/`);
      });
    });
  }).catch(err => {
    console.error('Failed to start Vite dev middleware:', err);
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SafeWatch Server] Running on http://0.0.0.0:${PORT}${BASE_PATH}`);
});
