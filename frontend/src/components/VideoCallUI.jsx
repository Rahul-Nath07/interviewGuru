import { Loader2Icon, MessageSquareIcon, UsersIcon, XIcon, MicIcon, MicOffIcon, VideoIcon, VideoOffIcon, PhoneOffIcon } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

function VideoCallUI({ localStream, peers, remoteUsers, messages, sendMessage, isInitializing }) {
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [messageInput, setMessageInput] = useState("");
  const localVideoRef = useRef(null);
  const remoteVideoRefs = useRef(new Map());
  const messagesEndRef = useRef(null);

  // Set local stream to video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Set remote streams to video elements
  useEffect(() => {
    peers.forEach(([peerId, peer]) => {
      if (peer && peer.streams && peer.streams[0]) {
        const videoElement = remoteVideoRefs.current.get(peerId);
        if (videoElement) {
          videoElement.srcObject = peer.streams[0];
        }
      }
    });
  }, [peers]);

  // Auto scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleToggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !isAudioOn;
      });
      setIsAudioOn(!isAudioOn);
    }
  };

  const handleToggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !isVideoOn;
      });
      setIsVideoOn(!isVideoOn);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim()) {
      sendMessage(messageInput);
      setMessageInput("");
    }
  };

  const handleEndCall = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    navigate("/dashboard");
  };

  if (isInitializing) {
    return (
      <div className="h-full flex items-center justify-center bg-black">
        <div className="text-center text-white">
          <Loader2Icon className="w-12 h-12 mx-auto animate-spin mb-4" />
          <p className="text-lg">Initializing connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-3 relative bg-black text-white">
      <div className="flex-1 flex flex-col gap-3">
        {/* Header with controls */}
        <div className="flex items-center justify-between gap-2 bg-gray-900 p-3 rounded-lg shadow border border-gray-700">
          <div className="flex items-center gap-2">
            <UsersIcon className="w-5 h-5" />
            <span className="font-semibold">
              {remoteUsers.length + 1} {remoteUsers.length + 1 === 1 ? "participant" : "participants"}
            </span>
          </div>
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`btn btn-sm gap-2 ${
              isChatOpen
                ? "bg-white text-black"
                : "bg-gray-700 text-white hover:bg-gray-600"
            }`}
            title={isChatOpen ? "Hide chat" : "Show chat"}
          >
            <MessageSquareIcon className="size-4" />
            Chat
          </button>
        </div>

        {/* Video Grid */}
        <div className="flex-1 grid grid-cols-2 gap-2 bg-gray-950 rounded-lg overflow-hidden p-2">
          {/* Local Video */}
          <div className="relative bg-black rounded-lg overflow-hidden border-2 border-gray-700">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded text-xs">
              You
            </div>
          </div>

          {/* Remote Videos */}
          {remoteUsers.map((user) => (
            <div key={user.socketId} className="relative bg-black rounded-lg overflow-hidden border-2 border-gray-700">
              <video
                ref={(el) => {
                  if (el) remoteVideoRefs.current.set(user.socketId, el);
                }}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded text-xs">
                {user.userName}
              </div>
            </div>
          ))}

          {/* Empty slots */}
          {remoteUsers.length === 0 && (
            <div className="flex items-center justify-center col-span-1 bg-gray-800 rounded-lg border-2 border-gray-700">
              <div className="text-center text-gray-500">
                <p className="text-sm">Waiting for</p>
                <p className="text-sm">participant...</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-gray-900 p-3 rounded-lg shadow border border-gray-700 flex justify-center gap-3">
          <button
            onClick={handleToggleAudio}
            className={`btn btn-sm gap-2 ${
              isAudioOn
                ? "bg-gray-700 hover:bg-gray-600"
                : "bg-red-600 hover:bg-red-700"
            }`}
            title={isAudioOn ? "Mute" : "Unmute"}
          >
            {isAudioOn ? <MicIcon className="size-4" /> : <MicOffIcon className="size-4" />}
            {isAudioOn ? "Mute" : "Unmuted"}
          </button>

          <button
            onClick={handleToggleVideo}
            className={`btn btn-sm gap-2 ${
              isVideoOn
                ? "bg-gray-700 hover:bg-gray-600"
                : "bg-red-600 hover:bg-red-700"
            }`}
            title={isVideoOn ? "Stop Video" : "Start Video"}
          >
            {isVideoOn ? <VideoIcon className="size-4" /> : <VideoOffIcon className="size-4" />}
            {isVideoOn ? "Video" : "Video Off"}
          </button>

          <button
            onClick={handleEndCall}
            className="btn btn-sm gap-2 bg-red-600 hover:bg-red-700"
            title="End call"
          >
            <PhoneOffIcon className="size-4" />
            End Call
          </button>
        </div>
      </div>

      {/* Chat Section */}
      <div
        className={`flex flex-col rounded-lg shadow overflow-hidden bg-gray-900 border border-gray-700 transition-all duration-300 ease-in-out ${
          isChatOpen ? "w-80 opacity-100" : "w-0 opacity-0"
        }`}
      >
        {isChatOpen && (
          <>
            <div className="bg-black p-3 border-b border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-white">Session Chat</h3>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
                title="Close chat"
              >
                <XIcon className="size-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-4">
                  No messages yet
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="text-xs text-gray-400">{msg.userName}</div>
                    <div className="bg-gray-800 p-2 rounded text-sm text-white break-words">
                      {msg.message}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form
              onSubmit={handleSendMessage}
              className="border-t border-gray-700 p-3 space-y-2"
            >
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                className="w-full px-2 py-2 bg-gray-800 border border-gray-700 rounded text-white text-sm placeholder-gray-500 focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                className="w-full btn btn-sm bg-white text-black hover:bg-gray-200"
              >
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default VideoCallUI;
