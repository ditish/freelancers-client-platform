const express = require("express");
const http = require("http");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");
const { connectedUsers, getConnectedUsers } = require("./socket");

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cookieParser());
const allowedOrigins = [
  "http://localhost:5173",
  "https://freelancers-client-platform.vercel.app"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://freelancers-client-platform.vercel.app"
    ],
    credentials: true
  }
});

io.on("connection", (socket) => {
  console.log("user connected from socket", socket.id);

  socket.on("join", (userId) => {
    connectedUsers[userId] = socket.id;
    console.log("user joined from socket", userId);
  });

   socket.on("join-chat", (conversationId) => {
     socket.join(conversationId);
     console.log("user join coneversation")
  });
 

  socket.on("send-message", (message) => {
    io.to(message.conversationId)
      .emit("receive-message", message);
    console.log("user send message")
  });

  socket.on("edit-message", (message) => {
  io.to(message.conversationId).emit("message-edited", message);
  console.log("message edited and broadcast");
});

    socket.on("delete-message", (message) => {
  io.to(message.conversationId).emit("message-deleted", message);
  console.log("message deleted and broadcast");
    });
  
    socket.on("markAsRead", async ({ conversationId, userId }) => {
      try {
      
      const Conversation = require("./model/conversation");

      await Conversation.updateOne(
        { _id: conversationId, "lastRead.user": userId },
        { $set: { "lastRead.$.timestamp": new Date() } }
      );
      await Conversation.updateOne(
        { _id: conversationId, "lastRead.user": { $ne: userId } },
        { $push: { lastRead: { user: userId, timestamp: new Date() } } }
        );
        console.log("message is markasreaded");
      // broadcast to the room — everyone else in this conversation sees it was read
      io.to(conversationId).emit("markAsRead", { conversationId, readBy: userId });
    } catch (err) {
      console.error("markAsRead error:", err);
    }
  });
  
  

  socket.on("disconnect", () => {
    Object.keys(connectedUsers).forEach(key => {
      if (connectedUsers[key] === socket.id) {
        delete connectedUsers[key];
        console.log("user gone")
      }
    });
  });
});

// Routes
app.get("/", (req, res) => res.send("API running"));
app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/clientRoutes"));
app.use("/api", require("./routes/chatbotRoutes"));
app.use("/api", require("./routes/freelancersRoutes"));
app.use("/api/project", require("./routes/projectRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/invoices", require("./routes/invoiceRoutes"));
app.use("/api/conversations", require("./routes/conversationRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 

module.exports = { app, server, io };
