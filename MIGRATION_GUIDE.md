# WebRTC + WebSocket Migration Guide

## Overview
Successfully migrated InterviewGuru from **Inngest + Stream.io** to **WebRTC + WebSocket** for real-time communication.

## What Changed

### Backend Migration ✅

#### Dependencies Removed
- `inngest` - Event processing
- `stream-chat` - Managed chat service
- `@stream-io/node-sdk` - Managed video service

#### Dependencies Added
- `socket.io` - WebSocket server for real-time communication

#### Files Created
- **`src/lib/websocket.js`** - Socket.io event handlers
  - Session room management
  - WebRTC signaling (offer/answer/ICE candidates)
  - Chat message broadcasting

#### Files Updated
- **`server.js`** - Integrated Socket.io with HTTP server
- **`src/lib/inngest.js`** - Simplified to basic user sync functions
- **`src/lib/stream.js`** - Marked as deprecated
- **`src/controllers/sessionController.js`** - Removed Stream API calls
- **`src/controllers/chatController.js`** - Simplified to user info endpoint
- **`package.json`** - Updated dependencies

### Frontend Migration ✅

#### Dependencies Removed
- `@stream-io/video-react-sdk` - Managed video UI
- `stream-chat` - Managed chat client
- `stream-chat-react` - Stream chat components

#### Dependencies Added
- `socket.io-client` - WebSocket client
- `simple-peer` - WebRTC peer connection library

#### Files Created
- **`src/lib/websocket.js`** - WebSocket client utilities
  - Socket initialization
  - WebRTC signaling helpers
  - Chat message utilities

- **`src/hooks/useWebSocket.js`** - React hook
  - Manages WebSocket connection
  - Handles WebRTC peer connections
  - Manages local/remote streams
  - Handles chat messages

- **`src/components/VideoCallUI.jsx`** - Replaced with new implementation
  - Custom video grid layout
  - Audio/Video toggle controls
  - In-app chat UI
  - Black and white color scheme

#### Files Updated
- **`src/pages/SessionPage.jsx`** - Updated to use new WebSocket hook
- **`src/lib/stream.js`** - Marked as deprecated
- **`src/hooks/useStreamClient.js`** - Marked as deprecated
- **`package.json`** - Updated dependencies

## Architecture

### WebSocket Events

**Server listens for:**
- `join-session` - User joins a session room
- `leave-session` - User leaves a session
- `send-message` - Chat message sent
- `webrtc-offer` - WebRTC offer signaling
- `webrtc-answer` - WebRTC answer signaling
- `ice-candidate` - ICE candidate for NAT traversal

**Server emits:**
- `existing-users` - Send existing participants to new user
- `user-joined` - Notify others when someone joins
- `user-left` - Notify others when someone leaves
- `receive-message` - Broadcast chat message
- `webrtc-offer/answer/ice-candidate` - Relay signaling data

### WebRTC Flow

1. User joins session via WebSocket
2. Server sends list of existing participants
3. Each new peer connection uses `simple-peer` library
4. Signaling data (offer/answer/ICE) exchanged via WebSocket
5. Peer-to-peer connection established for audio/video
6. STUN servers (Google) used for NAT traversal

## Configuration

### Backend Environment Variables
- `DB_URL` - MongoDB connection string
- `PORT` - Server port (default 3000)
- `CLIENT_URL` - Frontend URL for CORS
- `NODE_ENV` - Environment (development/production)

### Frontend Environment Variables
- `VITE_SERVER_URL` - Backend server URL (default http://localhost:3000)

## Running the Application

### Backend
```bash
cd e:\InterviewGuru\interviewguru\backend
npm install
npm run dev
```

### Frontend
```bash
cd e:\InterviewGuru\interviewguru\frontend
npm install
npm run dev
```

Both will start on their respective ports. Frontend connects to backend via WebSocket.

## Testing Checklist

- [ ] Start both backend and frontend servers
- [ ] Create a new session
- [ ] Join session in another browser/tab
- [ ] Video streams appear in both participants
- [ ] Audio/Video toggle works
- [ ] Send chat messages
- [ ] End session functionality
- [ ] Reconnection handling

## Known Limitations

1. **TURN Server**: Uses only STUN servers. For production, add TURN servers for better NAT traversal
2. **Scaling**: Current implementation suitable for 1-on-1 sessions. For larger groups, consider:
   - SFU (Selective Forwarding Unit) like Janus or Mediasoup
   - MCU (Multipoint Conferencing Unit)
3. **Recording**: Not implemented. Would need custom solution
4. **Screen Sharing**: Not implemented. Can use RTCDisplayMediaStreamConstraints

## Future Improvements

1. Add TURN server support in WebRTC configuration
2. Implement screen sharing via `getDisplayMedia()`
3. Add session recording
4. Implement bandwidth adaptation
5. Add reconnection with session recovery
6. Implement file sharing
7. Add persistent chat history

## Migration Summary

| Feature | Before | After |
|---------|--------|-------|
| Video Calls | Stream managed service | WebRTC P2P |
| Chat | Stream managed service | WebSocket + frontend state |
| Background Jobs | Inngest | Direct database operations |
| Real-time Updates | Stream events | Socket.io events |
| Cost | Subscription-based | Self-hosted |
| Control | Limited customization | Full control |
