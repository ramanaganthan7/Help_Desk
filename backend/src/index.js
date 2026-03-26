import cors from 'cors';
import express from 'express';
import { seedUsers } from './db.js';
import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';

const app = express();
const PORT = 3001;

app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('*', (req, res) => res.status(404).json({ error: 'Endpoint not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

async function start() {
  await seedUsers();
  app.listen(PORT, () => {
    console.log(`\n🎫 Helpdesk Backend running on http://localhost:${PORT}`);
    console.log(`\nDemo accounts:`);
    console.log(`  Admin    → admin@helpdesk.com    / admin123`);
    console.log(`  Employee → employee@helpdesk.com / employee123\n`);
  });
}

start().catch(err => { console.error(err); process.exit(1); });
