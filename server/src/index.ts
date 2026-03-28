import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import type { AnimeProfile, Message } from './types/types.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const users = new Map<string, AnimeProfile>();

const getOnlineProfiles = (): AnimeProfile[] => {
  return Array.from(users.values());
};

const findSocketIdByProfileId = (profileId: string): string | undefined => {
  for (const [socketId, profile] of users.entries()) {
    if (profile.id === profileId) {
      return socketId;
    }
  }
  return undefined;
};

io.on('connection', (socket) => {
  console.log('A shinobi connected:', socket.id);

  socket.on('join', (profile: AnimeProfile) => {
    users.set(socket.id, profile);
    console.log(`[IDENTITY_LINKED] ${profile.name} (ID: ${profile.id}) joined as ${profile.character_class}`);
    socket.broadcast.emit('user_joined', profile);
    io.emit('users_snapshot', getOnlineProfiles());
  });

  socket.on('send_message', (message: Message) => {
    // Log metadata only, never content
    console.log(`[MESSAGE_RELAY] From: ${message.sender_id} -> ${message.recipient_id} | Type: ${message.type} | Priority: ${message.priority}`);

    // Targeted relay for direct encrypted messages.
    if (message.recipient_id === 'all') {
      io.emit('new_message', message);
    } else {
      const recipientSocketId = findSocketIdByProfileId(message.recipient_id);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('new_message', message);
      }
    }
    
    // Simple XP Progression system
    const profile = users.get(socket.id);
    if (profile) {
      profile.xp_level += message.priority === 'high' ? 5 : 1;
      socket.emit('xp_update', profile.xp_level);
    }
  });

  socket.on('disconnect', () => {
    const profile = users.get(socket.id);
    if (profile) {
      console.log(`[IDENTITY_VANISHED] ${profile.name} left the network.`);
      users.delete(socket.id);
      io.emit('users_snapshot', getOnlineProfiles());
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n--- SHINOBI STEALTH NETWORK ACTIVE ---`);
  console.log(`Relay Node: http://localhost:${PORT}\n`);
});
