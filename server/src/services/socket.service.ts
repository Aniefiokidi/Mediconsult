import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { verifyAccessToken } from '../utils/jwt';

interface ChatMessage {
  bookingId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  content: string;
  timestamp: string;
}

export const initSocket = (server: HttpServer): SocketServer => {
  const io = new SocketServer(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication required'));
    try {
      const payload = verifyAccessToken(token as string);
      (socket as Record<string, unknown> & typeof socket).user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on('join-consultation', (bookingId: string) => {
      socket.join(`consultation:${bookingId}`);
      socket.to(`consultation:${bookingId}`).emit('user-joined', { socketId: socket.id });
    });

    socket.on('send-message', (msg: ChatMessage) => {
      io.to(`consultation:${msg.bookingId}`).emit('receive-message', {
        ...msg,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('typing', ({ bookingId, isTyping }: { bookingId: string; isTyping: boolean }) => {
      socket.to(`consultation:${bookingId}`).emit('user-typing', { isTyping, socketId: socket.id });
    });

    socket.on('leave-consultation', (bookingId: string) => {
      socket.leave(`consultation:${bookingId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};
