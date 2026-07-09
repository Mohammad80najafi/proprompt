import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const JWT_SECRET = process.env.JWT_SECRET || 'ai-intelligence-hub-secret-key-2026';

interface JWTPayload {
  userId: string;
  email: string;
  username: string;
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    path: '/api/socketio',
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Track online users: userId -> Set<socketId>
  const onlineUsers = new Map<string, Set<string>>();

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      (socket as any).userId = decoded.userId;
      (socket as any).username = decoded.username;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId as string;
    const username = (socket as any).username as string;

    // Track user as online
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId)!.add(socket.id);

    // Send current online users list to the newly connected client
    const currentOnlineUserIds = Array.from(onlineUsers.keys());
    socket.emit('online-users', { userIds: currentOnlineUserIds });

    // Broadcast online status to all OTHER clients
    socket.broadcast.emit('user:online', { userId, username });

    // Join a personal room for targeted messages
    socket.join(`user:${userId}`);

    console.log(`[Socket] ${username} connected (${socket.id}), online users: ${currentOnlineUserIds.length}`);

    // Handle sending messages
    socket.on('message:send', (data: { receiverId: string; content: string }) => {
      // Broadcast to receiver's room
      io.to(`user:${data.receiverId}`).emit('message:new', {
        senderId: userId,
        senderUsername: username,
        receiverId: data.receiverId,
        content: data.content,
        createdAt: new Date().toISOString(),
      });

      // Also broadcast to sender's other tabs/devices
      io.to(`user:${userId}`).emit('message:sent', {
        senderId: userId,
        senderUsername: username,
        receiverId: data.receiverId,
        content: data.content,
        createdAt: new Date().toISOString(),
      });
    });

    // Handle typing indicators
    socket.on('typing:start', (data: { receiverId: string }) => {
      io.to(`user:${data.receiverId}`).emit('typing:start', {
        userId,
        username,
      });
    });

    socket.on('typing:stop', (data: { receiverId: string }) => {
      io.to(`user:${data.receiverId}`).emit('typing:stop', {
        userId,
        username,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      const userSockets = onlineUsers.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);
          socket.broadcast.emit('user:offline', { userId });
        }
      }
      console.log(`[Socket] ${username} disconnected (${socket.id}), remaining online: ${onlineUsers.size}`);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> Socket.io ready on ws://${hostname}:${port}/api/socketio`);
  });
});
