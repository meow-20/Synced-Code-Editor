import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { YSocketIO } from "y-socket.io/dist/server";

// create an express app
const app = express();
// wrap the express app with an HTTP server
const httpServer = createServer(app);

// create a new Socket.IO server and attach it to the HTTP server
const io = new Server(httpServer, {
  cors: {
    origin: "*", // allow all origins for testing purposes
    methods: ["GET", "POST"],
  },
});
const ySocketIO = new YSocketIO(io);
ySocketIO.initialize()

app.get("/health", (req, res) => {
  res.status(200).json({ 
    message: "Server is healthy",
    success: true
});
});

// listen for incoming connections on port 3000
httpServer.listen(3000, () => {
  console.log("Server is running on port 3000");
});
