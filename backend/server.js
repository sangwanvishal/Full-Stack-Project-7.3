// backend/server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Allow CORS from frontend (modify origin for production)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Simple landing route
app.get('/', (req, res) => {
  res.send('Socket.io Chat Server is running');
});

// Track connected users (optional simple map)
const users = new Map();

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // When a client joins with a name
  socket.on('join', (name) => {
    users.set(socket.id, name || 'Anonymous');
    // Notify all clients that a user joined
    io.emit('user-list', Array.from(users.values()));
    io.emit('message', {
      user: 'System',
      text: `${users.get(socket.id)} joined the chat`,
      time: new Date().toISOString(),
    });
  });

  // When receiving a chat message from a client
  socket.on('send-message', (msg) => {
    const user = users.get(socket.id) || 'Anonymous';
    const payload = {
      user,
      text: msg,
      time: new Date().toISOString(),
    };
    // broadcast message to all connected clients
    io.emit('message', payload);
  });

  // Client disconnects
  socket.on('disconnect', () => {
    const name = users.get(socket.id) || 'Anonymous';
    users.delete(socket.id);
    console.log(`Client disconnected: ${socket.id} (${name})`);
    io.emit('user-list', Array.from(users.values()));
    io.emit('message', {
      user: 'System',
      text: `${name} left the chat`,
      time: new Date().toISOString(),
    });
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Socket.io server listening on port ${PORT}`);
});
