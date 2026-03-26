/**
 * Simple JSON-file based database — no native compilation required.
 * Data is persisted in helpdesk-data.json next to the backend src folder.
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_FILE = join(__dirname, '..', 'helpdesk-data.json');

let store = {
  users: [],
  tickets: [],
  ticket_comments: [],
  _seq: { users: 0, tickets: 0, ticket_comments: 0 }
};

function load() {
  if (existsSync(DB_FILE)) {
    try { store = JSON.parse(readFileSync(DB_FILE, 'utf8')); }
    catch { console.warn('Could not parse data file — starting fresh.'); }
  }
}

function save() { writeFileSync(DB_FILE, JSON.stringify(store, null, 2)); }

function nextId(table) {
  store._seq[table] = (store._seq[table] || 0) + 1;
  return store._seq[table];
}

load();

// Seed default admin + employee accounts on first run
export async function seedUsers() {
  const toSeed = [
    { email: 'admin@helpdesk.com',    password: 'admin123',    role: 'admin' },
    { email: 'employee@helpdesk.com', password: 'employee123', role: 'user'  },
  ];

  for (const { email, password, role } of toSeed) {
    if (!store.users.find(u => u.email === email)) {
      const hashed = await bcrypt.hash(password, 10);
      store.users.push({
        id: nextId('users'),
        email,
        password: hashed,
        role,
        created_at: new Date().toISOString(),
        last_login: null
      });
      console.log(`Seeded: ${email} / ${password}  (${role})`);
    }
  }
  save();
}

const db = {
  users: {
    findByEmail(email) { return store.users.find(u => u.email === email.toLowerCase()) || null; },
    findById(id)       { return store.users.find(u => u.id === id) || null; },
    create({ email, password, role = 'user' }) {
      const user = { id: nextId('users'), email: email.toLowerCase(), password, role, created_at: new Date().toISOString(), last_login: null };
      store.users.push(user); save(); return user;
    },
    updateLastLogin(id) {
      const u = store.users.find(u => u.id === id);
      if (u) { u.last_login = new Date().toISOString(); save(); }
    },
    all() { return store.users.map(({ password: _, ...safe }) => safe); }
  },
  tickets: {
    all()         { return [...store.tickets].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); },
    forUser(uid)  { return store.tickets.filter(t => t.user_id === uid).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); },
    findById(id)  { return store.tickets.find(t => t.id === id) || null; },
    create({ title, description, priority = 'medium', category = 'general', user_id, user_email }) {
      const ticket = {
        id: nextId('tickets'), title, description, priority, category,
        status: 'open', user_id, user_email,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString()
      };
      store.tickets.push(ticket); save(); return ticket;
    },
    update(id, fields) {
      const t = store.tickets.find(t => t.id === id);
      if (!t) return null;
      Object.assign(t, fields, { updated_at: new Date().toISOString() });
      save(); return t;
    },
    delete(id) {
      const idx = store.tickets.findIndex(t => t.id === id);
      if (idx === -1) return null;
      const [removed] = store.tickets.splice(idx, 1);
      store.ticket_comments = store.ticket_comments.filter(c => c.ticket_id !== id);
      save(); return removed;
    }
  },
  comments: {
    forTicket(ticketId) {
      return store.ticket_comments
        .filter(c => c.ticket_id === ticketId)
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    },
    create({ ticket_id, user_id, user_email, content }) {
      const comment = { id: nextId('ticket_comments'), ticket_id, user_id, user_email, content, created_at: new Date().toISOString() };
      store.ticket_comments.push(comment); save(); return comment;
    }
  }
};

export { db };
export default db;
