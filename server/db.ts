import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { 
  INITIAL_PERSONNEL, 
  INITIAL_VIOLATIONS, 
  INITIAL_REWARDS, 
  INITIAL_CHECKLISTS, 
  INITIAL_INSPECTIONS, 
  INITIAL_SETTINGS, 
  INITIAL_NOTIFICATIONS 
} from '../src/data/initialData';

const DATA_DIR = path.resolve(process.cwd(), '.data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'punishment.db');
const db = new Database(DB_PATH);

// Helper for scrypt password hashing
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const buf = crypto.scryptSync(password, salt, 64);
  return `${buf.toString('hex')}.${salt}`;
}

export function verifyPassword(stored: string, supplied: string): boolean {
  try {
    const [hashed, salt] = stored.split('.');
    if (!hashed || !salt) return false;
    const buf = crypto.scryptSync(supplied, salt, 64);
    return buf.toString('hex') === hashed;
  } catch {
    return false;
  }
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      password TEXT,
      full_name TEXT,
      role TEXT,
      avatar TEXT,
      managed_department TEXT,
      phone_number TEXT,
      email TEXT,
      telegram_username TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS personnel (
      id TEXT PRIMARY KEY,
      personnel_id TEXT UNIQUE,
      full_name TEXT,
      department TEXT,
      job_title TEXT,
      national_id TEXT,
      hire_date TEXT,
      phone_number TEXT
    );

    CREATE TABLE IF NOT EXISTS violation_records (
      id TEXT PRIMARY KEY,
      employee_name TEXT,
      personnel_id TEXT,
      department TEXT,
      department_source TEXT,
      reporter_name TEXT,
      date TEXT,
      violation_type TEXT,
      violation_code INTEGER,
      description TEXT,
      severity TEXT,
      score INTEGER,
      penalty_actions TEXT,
      violation_stage INTEGER,
      status TEXT,
      is_approved INTEGER,
      is_archived INTEGER
    );

    CREATE TABLE IF NOT EXISTS reward_records (
      id TEXT PRIMARY KEY,
      employee_name TEXT,
      personnel_id TEXT,
      department TEXT,
      department_source TEXT,
      reporter_name TEXT,
      date TEXT,
      reward_type TEXT,
      reward_code INTEGER,
      description TEXT,
      score INTEGER,
      rewards_given TEXT,
      is_approved INTEGER,
      is_archived INTEGER
    );

    CREATE TABLE IF NOT EXISTS checklists (
      id TEXT PRIMARY KEY,
      title TEXT,
      department TEXT,
      items TEXT,
      is_active INTEGER
    );

    CREATE TABLE IF NOT EXISTS inspections (
      id TEXT PRIMARY KEY,
      checklist_id TEXT,
      inspector_name TEXT,
      department TEXT,
      date TEXT,
      status TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      title TEXT,
      message TEXT,
      date TEXT,
      is_read INTEGER
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT,
      expires_at INTEGER
    );
  `);

  // Seed if empty
  const userCountStmt = db.prepare('SELECT COUNT(*) as count FROM users');
  const userCount = (userCountStmt.get() as any).count;

  if (userCount === 0) {
    const adminPass = hashPassword('Pass123');
    const insertUser = db.prepare(`
      INSERT INTO users (id, username, password, full_name, role, avatar, managed_department, phone_number, email, telegram_username, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    // First user is Developer / Admin
    insertUser.run('u-dev', 'admin', adminPass, 'مدیر کل سیستم', 'DEVELOPER', '', '', '09121111111', 'admin@danialsteel.ir', '@admin', new Date().toISOString());
    insertUser.run('u-mgr', 'Manager123', adminPass, 'مدیر کارخانه', 'PLANT_MANAGER', '', '', '09122222222', 'manager@danialsteel.ir', '', new Date().toISOString());

    // Seed Personnel
    const insPers = db.prepare(`
      INSERT INTO personnel (id, personnel_id, full_name, department, job_title, national_id, hire_date, phone_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of INITIAL_PERSONNEL) {
      insPers.run(p.id, p.personnelId, p.fullName, p.department, p.jobTitle, p.nationalId, p.hireDate, p.phoneNumber);
    }

    // Seed Violations
    const insV = db.prepare(`
      INSERT INTO violation_records (id, employee_name, personnel_id, department, department_source, reporter_name, date, violation_type, violation_code, description, severity, score, penalty_actions, violation_stage, status, is_approved, is_archived)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const v of INITIAL_VIOLATIONS) {
      insV.run(
        v.id, v.employeeName, v.personnelId, v.department, v.departmentSource, v.reporterName, v.date, 
        v.violationType, v.violationCode, v.description, v.severity, v.score, 
        JSON.stringify(v.penaltyActions || []), v.violationStage || 1, v.status || 'Pending', 
        v.isApproved ? 1 : 0, v.isArchived ? 1 : 0
      );
    }

    // Seed Rewards
    const insR = db.prepare(`
      INSERT INTO reward_records (id, employee_name, personnel_id, department, department_source, reporter_name, date, reward_type, reward_code, description, score, rewards_given, is_approved, is_archived)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of INITIAL_REWARDS) {
      insR.run(
        r.id, r.employeeName, r.personnelId, r.department, r.departmentSource, r.reporterName, r.date,
        r.rewardType, r.rewardCode, r.description, r.score, JSON.stringify(r.rewardsGiven || []),
        r.isApproved ? 1 : 0, r.isArchived ? 1 : 0
      );
    }

    // Seed Checklists
    const insChk = db.prepare(`INSERT INTO checklists (id, title, department, items, is_active) VALUES (?, ?, ?, ?, ?)`);
    for (const c of INITIAL_CHECKLISTS) {
      insChk.run(c.id, c.title, c.department, JSON.stringify(c.items), c.isActive ? 1 : 0);
    }

    // Seed Inspections
    const insInsp = db.prepare(`INSERT INTO inspections (id, checklist_id, inspector_name, department, date, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    for (const i of INITIAL_INSPECTIONS) {
      insInsp.run(i.id, i.checklistId, i.inspectorName, i.department, i.date, i.status, i.notes);
    }

    // Seed Settings
    const insSet = db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?)`);
    for (const [k, v] of Object.entries(INITIAL_SETTINGS)) {
      insSet.run(k, String(v));
    }

    // Seed Notifications
    const insNotif = db.prepare(`INSERT INTO notifications (id, title, message, date, is_read) VALUES (?, ?, ?, ?, ?)`);
    for (const n of INITIAL_NOTIFICATIONS) {
      insNotif.run(n.id, n.title, n.message, n.date, n.isRead ? 1 : 0);
    }
  }
}

// Session Management
export function createServerSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const stmt = db.prepare(`INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`);
  stmt.run(token, userId, expiresAt);
  return token;
}

export function getServerSession(token: string): any {
  if (!token) return null;
  const stmt = db.prepare(`SELECT * FROM sessions WHERE token = ? AND expires_at > ?`);
  const session = stmt.get(token, Date.now()) as any;
  if (!session) return null;

  const userStmt = db.prepare(`SELECT id, username, full_name, role, avatar, managed_department, phone_number, email, telegram_username FROM users WHERE id = ?`);
  const user = userStmt.get(session.user_id);
  return user || null;
}

export function deleteServerSession(token: string) {
  const stmt = db.prepare(`SELECT * FROM sessions WHERE token = ?`);
  stmt.get(token);
  // Actually delete
  const del = db.prepare(`DELETE FROM sessions WHERE token = ?`);
  del.run(token);
}

// Universal Generic Methods
export function getAll(table: string): any[] {
  const stmt = db.prepare(`SELECT * FROM ${table}`);
  const rows = stmt.all() as any[];
  return rows.map(parseRow);
}

export function getById(table: string, id: string): any {
  const stmt = db.prepare(`SELECT * FROM ${table} WHERE id = ?`);
  const row = stmt.get(id);
  return row ? parseRow(row) : null;
}

export function createRecord(table: string, data: any): any {
  const id = data.id || 'rec-' + crypto.randomBytes(6).toString('hex');
  const payload = { ...data, id };
  const keys = Object.keys(payload);
  const values = keys.map(k => {
    const val = payload[k];
    if (Array.isArray(val) || (val && typeof val === 'object')) {
      return JSON.stringify(val);
    }
    if (typeof val === 'boolean') {
      return val ? 1 : 0;
    }
    return val !== undefined ? val : null;
  });

  const placeholders = keys.map(() => '?').join(', ');
  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
  
  const stmt = db.prepare(sql);
  stmt.run(...values);
  return getById(table, id);
}

export function updateRecord(table: string, id: string, data: any): any {
  const existing = getById(table, id);
  if (!existing) return null;

  const merged = { ...existing, ...data };
  delete merged.id;

  const keys = Object.keys(merged);
  const values = keys.map(k => {
    const val = merged[k];
    if (Array.isArray(val) || (val && typeof val === 'object')) {
      return JSON.stringify(val);
    }
    if (typeof val === 'boolean') {
      return val ? 1 : 0;
    }
    return val !== undefined ? val : null;
  });

  const setClause = keys.map(k => `${k} = ?`).join(', ');
  values.push(id);

  const sql = `UPDATE ${table} SET ${setClause} WHERE id = ?`;
  const stmt = db.prepare(sql);
  stmt.run(...values);
  return getById(table, id);
}

export function deleteRecord(table: string, id: string): boolean {
  const stmt = db.prepare(`DELETE FROM ${table} WHERE id = ?`);
  const res = stmt.run(id);
  return res.changes > 0;
}

export function bulkDeleteRecords(table: string, ids: string[]): number {
  if (!ids || ids.length === 0) return 0;
  const placeholders = ids.map(() => '?').join(', ');
  const stmt = db.prepare(`DELETE FROM ${table} WHERE id IN (${placeholders})`);
  const res = stmt.run(...ids);
  return res.changes;
}

export function getDatabaseCounts() {
  const tables = ['personnel', 'violation_records', 'reward_records', 'checklists', 'inspections', 'users', 'notifications'];
  const counts: Record<string, number> = {};
  for (const t of tables) {
    try {
      const res = db.prepare(`SELECT COUNT(*) as count FROM ${t}`).get() as any;
      counts[t] = res.count || 0;
    } catch {
      counts[t] = 0;
    }
  }
  return counts;
}

export function getSettings(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM settings').all() as any[];
  const settings: Record<string, string> = {};
  for (const r of rows) {
    settings[r.key] = r.value;
  }
  return settings;
}

export function updateSettings(newSettings: Record<string, string>) {
  const upsert = db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
  for (const [k, v] of Object.entries(newSettings)) {
    upsert.run(k, String(v));
  }
  return getSettings();
}

export function resetDatabaseToInitial() {
  db.exec(`
    DELETE FROM users;
    DELETE FROM personnel;
    DELETE FROM violation_records;
    DELETE FROM reward_records;
    DELETE FROM checklists;
    DELETE FROM inspections;
    DELETE FROM settings;
    DELETE FROM notifications;
    DELETE FROM sessions;
  `);
  initDatabase();
}

function parseRow(row: any): any {
  if (!row) return row;
  const parsed = { ...row };
  for (const k of Object.keys(parsed)) {
    const val = parsed[k];
    if (typeof val === 'string') {
      if ((val.startsWith('[') && val.endsWith(']')) || (val.startsWith('{') && val.endsWith('}'))) {
        try {
          parsed[k] = JSON.parse(val);
        } catch {}
      }
    }
    if (k === 'is_approved' || k === 'is_archived' || k === 'is_active' || k === 'is_read') {
      parsed[k] = Boolean(val);
    }
  }
  return parsed;
}
