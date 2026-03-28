"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const types_1 = require("../../shared/types");
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*', // In production, restrict this
        methods: ['GET', 'POST'],
    },
});
// Mock database for metadata
const users = new Map();
const messageHistory = []; // Only stores encrypted message_blob
io.on('connection', (socket) => {
    console.log('A shinobi connected:', socket.id);
    socket.on('join', (profile) => {
        users.set(socket.id, profile);
        console.log(`${profile.name} (${profile.character_class}) has joined the shadows.`);
        // Broadcast to others
        socket.broadcast.emit('user_joined', profile);
    });
    socket.on('send_message', (message) => {
        // Constraint: Only store encrypted_blob, never cleartext
        messageHistory.push(message);
        // Broadcast the encrypted message to everyone
        io.emit('new_message', message);
        // Award XP for activity (gamification)
        const profile = users.get(socket.id);
        if (profile) {
            profile.xp_level += 1;
            socket.emit('xp_update', profile.xp_level);
        }
    });
    socket.on('disconnect', () => {
        const profile = users.get(socket.id);
        if (profile) {
            console.log(`${profile.name} vanished into smoke.`);
            users.delete(socket.id);
        }
    });
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Shinobi Stealth Chat Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map