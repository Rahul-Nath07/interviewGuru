// Chat is now handled via WebSocket connections
// This endpoint can be used for user authentication verification

export async function getStreamToken(req, res) {
  try {
    // Return user info for client-side WebSocket authentication
    res.status(200).json({
      userId: req.user.clerkId,
      userName: req.user.name,
      userImage: req.user.image,
    });
  } catch (error) {
    console.log("Error in getStreamToken controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
