const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://queuelesscampus27-ouuni5neb-pavanteja077s-projects.vercel.app'
  ],
  credentials: true
}));
app.use(express.json());

// Create HTTP server for Socket.IO
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000',
      'https://queuelesscampus27-ouuni5neb-pavanteja077s-projects.vercel.app'
    ],
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  }
});

// Setup Socket.IO
require('./sockets/queueSocket')(io);

// Pass io to request object if controllers need it
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/counters', require('./routes/counterRoutes'));
app.use('/api/tokens', require('./routes/tokenRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

app.get('/', (req, res) => {
  res.send('QueueLess API is running');
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use.`);
    console.error(`   Run this to fix: netstat -ano | findstr :${PORT}  then  taskkill /PID <pid> /F`);
    process.exit(1);
  } else {
    throw err;
  }
});

