import Session from "../models/Session.js";

// Store active connections: Map of sessionId -> Set of socket ids
const activeSessions = new Map();

export const initializeWebSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join a session room
    socket.on("join-session", async (data) => {
      try {
        const { sessionId, userId, userName } = data;

        // Join socket to session room
        socket.join(sessionId);

        // Track active sessions
        if (!activeSessions.has(sessionId)) {
          activeSessions.set(sessionId, new Set());
        }
        activeSessions.get(sessionId).add(socket.id);

        // Notify others in the room that user joined
        socket.to(sessionId).emit("user-joined", {
          userId,
          userName,
          socketId: socket.id,
        });

        // Send list of other users in the room to the new user
        const otherUsers = Array.from(activeSessions.get(sessionId))
          .filter((id) => id !== socket.id)
          .map((id) => io.sockets.sockets.get(id)?._userData)
          .filter(Boolean);

        socket.emit("existing-users", otherUsers);

        console.log(`User ${userName} joined session ${sessionId}`);
      } catch (error) {
        console.error("Error in join-session:", error);
        socket.emit("error", { message: "Failed to join session" });
      }
    });

    // WebRTC Signaling - Offer
    socket.on("webrtc-offer", (data) => {
      const { sessionId, targetSocketId, offer } = data;
      io.to(targetSocketId).emit("webrtc-offer", {
        offer,
        senderSocketId: socket.id,
      });
    });

    // WebRTC Signaling - Answer
    socket.on("webrtc-answer", (data) => {
      const { sessionId, targetSocketId, answer } = data;
      io.to(targetSocketId).emit("webrtc-answer", {
        answer,
        senderSocketId: socket.id,
      });
    });

    // WebRTC Signaling - ICE Candidate
    socket.on("ice-candidate", (data) => {
      const { sessionId, targetSocketId, candidate } = data;
      io.to(targetSocketId).emit("ice-candidate", {
        candidate,
        senderSocketId: socket.id,
      });
    });

    // Chat Messages
    socket.on("send-message", async (data) => {
      try {
        const { sessionId, message, userName } = data;

        // Broadcast message to all users in the session
        io.to(sessionId).emit("receive-message", {
          message,
          userName,
          senderSocketId: socket.id,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Error in send-message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Leave session
    socket.on("leave-session", (data) => {
      try {
        const { sessionId, userName } = data;

        socket.leave(sessionId);

        // Remove from active sessions
        if (activeSessions.has(sessionId)) {
          activeSessions.get(sessionId).delete(socket.id);
          if (activeSessions.get(sessionId).size === 0) {
            activeSessions.delete(sessionId);
          }
        }

        // Notify others
        socket.to(sessionId).emit("user-left", {
          userName,
          socketId: socket.id,
        });

        console.log(`User ${userName} left session ${sessionId}`);
      } catch (error) {
        console.error("Error in leave-session:", error);
      }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);

      // Clean up active sessions
      activeSessions.forEach((users, sessionId) => {
        if (users.has(socket.id)) {
          users.delete(socket.id);
          if (users.size === 0) {
            activeSessions.delete(sessionId);
          }
        }
      });
    });
  });
};
