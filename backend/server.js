const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();

// ── Connect to MongoDB ─────────────────────────
connectDB();

// ── Middleware ─────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ── Health check ───────────────────────────────
app.get('/api/', (req, res) => {
  res.json({
    status: '✅ Solar Referral API is running!',
    time: new Date().toISOString(),
  });
});

app.get('/api/test', (req, res) => {
  res.send("Test route working");
});

// ── Routes (all prefixed with /api for ingress routing) ─────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/queries',   require('./routes/query'));
app.use('/api/referrals', require('./routes/referral')); // plural to match frontend
app.use('/api/leads',     require('./routes/leads'));
app.use('/api/user',      require('./routes/user'));
app.use('/api/payments',  require('./routes/payments'));
app.use('/api/customers', require('./routes/customers'));

// ── 404 handler ────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ── Start server ───────────────────────────────
const PORT = process.env.PORT || 8001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅ Server running at http://0.0.0.0:${PORT}`);
});
