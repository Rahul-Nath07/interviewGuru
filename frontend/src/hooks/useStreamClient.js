// DEPRECATED: This hook has been replaced with useWebSocket
// See useWebSocket.js for the new WebRTC + WebSocket implementation

export default function useStreamClient() {
  console.warn("useStreamClient is deprecated. Use useWebSocket instead.");
  return {
    localStream: null,
    peers: [],
    remoteUsers: [],
    messages: [],
    isInitializing: true,
    sendMessage: () => {},
  };
}
