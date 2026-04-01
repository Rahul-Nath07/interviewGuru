import { useState, useEffect, useRef, useCallback } from "react";
import Peer from "peerjs";
import toast from "react-hot-toast";
import {
  initializeWebSocket,
  disconnectWebSocket,
  joinSession,
  leaveSession,
  sendWebRTCOffer,
  sendWebRTCAnswer,
  sendICECandidate,
} from "../lib/websocket";

function useWebSocket(session, loadingSession, isHost, isParticipant, userData) {
  const [peers, setPeers] = useState(new Map());
  const [messages, setMessages] = useState([]);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [localStream, setLocalStream] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const socketRef = useRef(null);
  const peersRef = useRef(new Map());
  const peerConnectionRef = useRef(null);

  // Initialize WebSocket and get local media stream
  useEffect(() => {
    if (!session?.callId || loadingSession) return;
    if (!isHost && !isParticipant) return;
    if (session.status === "completed") return;

    const initialize = async () => {
      try {
        setIsInitializing(true);

        // Initialize WebSocket
        socketRef.current = initializeWebSocket();

        // Get local media stream
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
        setLocalStream(stream);

        // Join session room
        joinSession(session.callId, {
          userId: userData?.userId || "anonymous",
          userName: userData?.userName || "User",
        });

        // Listen for other users in the room
        socketRef.current.on("existing-users", (users) => {
          setRemoteUsers(users);

          // Create peer connections for each existing user
          users.forEach((user) => {
            createPeerConnection(user.socketId, false, stream);
          });
        });

        // Listen for new users joining
        socketRef.current.on("user-joined", (data) => {
          setRemoteUsers((prev) => [...prev, data]);
          createPeerConnection(data.socketId, true, stream);
        });

        // Listen for users leaving
        socketRef.current.on("user-left", (data) => {
          const peer = peersRef.current.get(data.socketId);
          if (peer) {
            peer.close();
            peersRef.current.delete(data.socketId);
          }
          setRemoteUsers((prev) => prev.filter((u) => u.socketId !== data.socketId));
        });

        // Listen for WebRTC signaling
        socketRef.current.on("webrtc-offer", ({ offer, senderSocketId }) => {
          // Signaling is handled by PeerJS internally
        });

        socketRef.current.on("webrtc-answer", ({ answer, senderSocketId }) => {
          // Signaling is handled by PeerJS internally
        });

        socketRef.current.on("ice-candidate", ({ candidate, senderSocketId }) => {
          // ICE candidates are handled by PeerJS internally
        });

        // Listen for chat messages
        socketRef.current.on("receive-message", (msg) => {
          setMessages((prev) => [...prev, msg]);
        });

        setIsInitializing(false);
      } catch (error) {
        console.error("Error initializing WebSocket:", error);
        toast.error("Failed to initialize connection");
        setIsInitializing(false);
      }
    };

    initialize();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      peersRef.current.forEach((peer) => peer.close());
      leaveSession(session.callId, userData?.userName || "User");
      disconnectWebSocket();
    };
  }, [session?.callId, loadingSession, isHost, isParticipant, userData]);

  const createPeerConnection = useCallback(
    (peerId, initiator, stream) => {
      if (peersRef.current.has(peerId)) return;

      try {
        const peerConnection = new RTCPeerConnection({
          iceServers: [
            { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
          ],
        });

        // Add local stream tracks
        if (stream) {
          stream.getTracks().forEach((track) => {
            peerConnection.addTrack(track, stream);
          });
        }

        // Handle remote stream
        const remoteStream = new MediaStream();

        peerConnection.ontrack = (event) => {
          console.log("Received remote track:", event.track.kind);
          remoteStream.addTrack(event.track);
          
          // Update peers map to trigger re-render
          setPeers((prev) => {
            const newPeers = new Map(prev);
            const peerData = newPeers.get(peerId) || {};
            newPeers.set(peerId, { ...peerData, stream: remoteStream });
            return newPeers;
          });
        };

        peerConnection.onicecandidate = (event) => {
          if (event.candidate && socketRef.current) {
            socketRef.current.emit("ice-candidate", {
              sessionId: session.callId,
              targetSocketId: peerId,
              candidate: event.candidate,
            });
          }
        };

        peerConnection.oniceconnectionstatechange = () => {
          console.log("ICE connection state:", peerConnection.iceConnectionState);
          if (peerConnection.iceConnectionState === "failed") {
            peerConnection.restartIce();
          }
        };

        // Create offer if initiator
        if (initiator) {
          peerConnection.createOffer().then((offer) => {
            peerConnection.setLocalDescription(offer);
            socketRef.current?.emit("webrtc-offer", {
              sessionId: session.callId,
              targetSocketId: peerId,
              offer: offer,
            });
          });
        }

        // Handle signaling messages
        socketRef.current?.on("webrtc-offer", ({ offer, senderSocketId }) => {
          if (senderSocketId === peerId && peerConnection.signalingState === "stable") {
            peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
            peerConnection.createAnswer().then((answer) => {
              peerConnection.setLocalDescription(answer);
              socketRef.current?.emit("webrtc-answer", {
                sessionId: session.callId,
                targetSocketId: peerId,
                answer: answer,
              });
            });
          }
        });

        socketRef.current?.on("webrtc-answer", ({ answer, senderSocketId }) => {
          if (senderSocketId === peerId && peerConnection.signalingState === "have-local-offer") {
            peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
          }
        });

        socketRef.current?.on("ice-candidate", ({ candidate, senderSocketId }) => {
          if (senderSocketId === peerId && peerConnection.remoteDescription) {
            peerConnection.addIceCandidate(new RTCIceCandidate(candidate)).catch((e) => {
              console.warn("Failed to add ICE candidate:", e);
            });
          }
        });

        peersRef.current.set(peerId, peerConnection);
        setPeers((prev) => new Map(prev).set(peerId, { connection: peerConnection }));
      } catch (error) {
        console.error("Error creating peer connection:", error);
        toast.error("Failed to establish connection");
      }
    },
    [session?.callId]
  );

  return {
    localStream,
    peers: Array.from(peers.entries()),
    remoteUsers,
    messages,
    isInitializing,
    sendMessage: (message) => {
      if (socketRef.current) {
        socketRef.current.emit("send-message", {
          sessionId: session.callId,
          message,
          userName: userData?.userName || "User",
        });
      }
    },
  };
}

export default useWebSocket;
