const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const meetupRoutes = require('./routes/meetups');
const { authenticateSocket } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/meetups', meetupRoutes);

// Serve static files from the React app build directory in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  // Catch all handler: send back React's index.html file for any non-API routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

// MongoDB connection
console.log('Attempting to connect to MongoDB...');
console.log('MongoDB URI exists:', !!process.env.MONGODB_URI);
console.log('JWT Secret exists:', !!process.env.JWT_SECRET);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/trulo')
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
    console.log('Database name:', mongoose.connection.name);
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    console.error('Connection string format check:', process.env.MONGODB_URI ? 'URI provided' : 'No URI provided');
  });

// Socket.io connection handling
const activeUsers = new Map(); // userId -> { socketId, location, meetupId }
const meetupRooms = new Map(); // meetupId -> Set of userIds

io.use(authenticateSocket);

io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);
  
  // Join user to their personal room
  socket.join(`user_${socket.userId}`);
  
  // Handle joining a meetup
  socket.on('join_meetup', (meetupId) => {
    socket.join(`meetup_${meetupId}`);
    
    // Add user to active users
    activeUsers.set(socket.userId, {
      socketId: socket.id,
      meetupId: meetupId,
      location: null,
      lastSeen: new Date()
    });
    
    // Add user to meetup room
    if (!meetupRooms.has(meetupId)) {
      meetupRooms.set(meetupId, new Set());
    }
    meetupRooms.get(meetupId).add(socket.userId);
    
    console.log(`User ${socket.userId} joined meetup ${meetupId}`);
    
    // Notify other users in the meetup
    socket.to(`meetup_${meetupId}`).emit('user_joined', {
      userId: socket.userId,
      timestamp: new Date()
    });
  });
  
  // Handle location updates
  socket.on('location_update', (data) => {
    const { latitude, longitude, meetupId } = data;
    
    // Update user's location
    if (activeUsers.has(socket.userId)) {
      const userData = activeUsers.get(socket.userId);
      userData.location = { latitude, longitude };
      userData.lastSeen = new Date();
      activeUsers.set(socket.userId, userData);
    }
    
    // Broadcast location to other users in the same meetup
    socket.to(`meetup_${meetupId}`).emit('location_updated', {
      userId: socket.userId,
      latitude,
      longitude,
      timestamp: new Date()
    });
  });
  
  // Handle leaving a meetup
  socket.on('leave_meetup', (meetupId) => {
    socket.leave(`meetup_${meetupId}`);
    
    // Remove user from meetup room
    if (meetupRooms.has(meetupId)) {
      meetupRooms.get(meetupId).delete(socket.userId);
      if (meetupRooms.get(meetupId).size === 0) {
        meetupRooms.delete(meetupId);
      }
    }
    
    // Notify other users
    socket.to(`meetup_${meetupId}`).emit('user_left', {
      userId: socket.userId,
      timestamp: new Date()
    });
    
    console.log(`User ${socket.userId} left meetup ${meetupId}`);
  });
  
  // Handle getting active users in a meetup
  socket.on('get_active_users', (meetupId) => {
    const meetupUsers = meetupRooms.get(meetupId) || new Set();
    const activeUsersData = [];
    
    meetupUsers.forEach(userId => {
      if (activeUsers.has(userId)) {
        const userData = activeUsers.get(userId);
        activeUsersData.push({
          userId,
          location: userData.location,
          lastSeen: userData.lastSeen
        });
      }
    });
    
    socket.emit('active_users', activeUsersData);
  });
  
  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.userId);
    
    // Remove user from active users
    if (activeUsers.has(socket.userId)) {
      const userData = activeUsers.get(socket.userId);
      const meetupId = userData.meetupId;
      
      // Remove from meetup room
      if (meetupId && meetupRooms.has(meetupId)) {
        meetupRooms.get(meetupId).delete(socket.userId);
        if (meetupRooms.get(meetupId).size === 0) {
          meetupRooms.delete(meetupId);
        }
        
        // Notify other users
        socket.to(`meetup_${meetupId}`).emit('user_left', {
          userId: socket.userId,
          timestamp: new Date()
        });
      }
      
      activeUsers.delete(socket.userId);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});