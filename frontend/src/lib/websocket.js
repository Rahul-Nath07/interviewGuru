import { io } from "socket.io-client";

let socket = null;

export const initializeWebSocket = (serverUrl = import.meta.env.VITE_SERVER_URL) => {
  if (socket && socket.connected) {
    return socket;
  }

  socket = io(serverUrl, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socket.on("connect", () => {
    console.log("WebSocket connected:", socket.id);
  });

  socket.on("disconnect", () => {
    console.log("WebSocket disconnected");
  });

  socket.on("error", (error) => {
    console.error("WebSocket error:", error);
  });

  return socket;
};

export const disconnectWebSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => {
  return socket;
};

// Utility functions for socket events
export const joinSession = (sessionId, userData) => {
  if (socket) {
    socket.emit("join-session", {
      sessionId,
      userId: userData.userId,
      userName: userData.userName,
    });
  }
};

export const leaveSession = (sessionId, userName) => {
  if (socket) {
    socket.emit("leave-session", {
      sessionId,
      userName,
    });
  }
};

export const sendMessage = (sessionId, message, userName) => {
  if (socket) {
    socket.emit("send-message", {
      sessionId,
      message,
      userName,
    });
  }
};

export const sendWebRTCOffer = (sessionId, targetSocketId, offer) => {
  if (socket) {
    socket.emit("webrtc-offer", {
      sessionId,
      targetSocketId,
      offer,
    });
  }
};

export const sendWebRTCAnswer = (sessionId, targetSocketId, answer) => {
  if (socket) {
    socket.emit("webrtc-answer", {
      sessionId,
      targetSocketId,
      answer,
    });
  }
};

export const sendICECandidate = (sessionId, targetSocketId, candidate) => {
  if (socket) {
    socket.emit("ice-candidate", {
      sessionId,
      targetSocketId,
      candidate,
    });
  }
};
