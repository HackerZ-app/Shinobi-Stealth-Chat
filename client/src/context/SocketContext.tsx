import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import type { AnimeProfile, Message } from '../types/types';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
  messages: Message[];
  onlineUsers: AnimeProfile[];
  sendMessage: (message: Message) => void;
  addLocalMessage: (message: Message) => void;
  joinChat: (profile: AnimeProfile) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

// Use relative URL to route through Vite proxy in dev, or absolute URL in production
const SOCKET_URL = import.meta.env.DEV ? '/' : 'http://localhost:5000';

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<AnimeProfile[]>([]);

  useEffect(() => {
    // In dev environments (Codespaces/GitHub Dev), use polling first to avoid WebSocket cert issues
    const transports = import.meta.env.DEV ? ['polling', 'websocket'] : ['websocket', 'polling'];
    
    const newSocket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,
      transports,
      // In dev environment, requests will be proxied by Vite
      ...(import.meta.env.DEV && { path: '/socket.io' })
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('✅ Connected to shinobi network');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('❌ Disconnected from shinobi network');
    });

    newSocket.on('connect_error', (error) => {
      console.error('🔴 Socket.io connection error:', error.message);
    });

    newSocket.on('error', (error) => {
      console.error('🔴 Socket error:', error);
    });

    newSocket.on('new_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on('users_snapshot', (users: AnimeProfile[]) => {
      setOnlineUsers(users);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const sendMessage = (message: Message) => {
    if (socket) {
      socket.emit('send_message', message);
    }
  };

  const addLocalMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const joinChat = (profile: AnimeProfile) => {
    if (socket) {
      socket.emit('join', profile);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, connected, messages, onlineUsers, sendMessage, addLocalMessage, joinChat }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
