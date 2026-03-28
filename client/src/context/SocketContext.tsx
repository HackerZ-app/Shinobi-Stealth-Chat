import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { AnimeProfile, Message } from '../types/types';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
  messages: Message[];
  sendMessage: (message: Message) => void;
  joinChat: (profile: AnimeProfile) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

const SOCKET_URL = 'http://localhost:5000';

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('Connected to shinobi network');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from shinobi network');
    });

    newSocket.on('new_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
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

  const joinChat = (profile: AnimeProfile) => {
    if (socket) {
      socket.emit('join', profile);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, connected, messages, sendMessage, joinChat }}>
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
