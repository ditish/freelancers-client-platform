const express = require("express");
const http = require("http");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");
const { connectedUsers, getConnectedUsers } = require("./socket");
const conversation = require("./model/conversation");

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
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
}));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://freelancers-client-platform.vercel.app"],
    credentials: true
  }
});

io.on("connection", (socket) => {
  console.log("user connected from socket", socket.id);

  socket.on("join", (userId) => {
    connectedUsers[userId] = socket.id;
     socket.join(userId);
    console.log("user joined from socket", userId);
  });

   socket.on("join-chat", (conversationId) => {
     socket.join(conversationId);
     console.log("user join coneversation")
  });
 

socket.on("send-message", async (message) => {
  try {
    const convo = await conversation.findById(message.conversationId).select("participants");
    if (!convo) return;

    const rooms = [message.conversationId, ...convo.participants.map(String)];
    socket.to(rooms).emit("receive-message", message);
    console.log("user send message");
  } catch (error) {
    console.log("send-message error", error.message);
  }
});

  socket.on("edit-message", (message) => {
  io.to(message.conversationId).emit("message-edited", message);
  console.log("message edited and broadcast");
});

    socket.on("delete-message", (message) => {
  io.to(message.conversationId).emit("message-deleted", message);
  console.log("message deleted and broadcast");
    });
  
socket.on("markAsRead", ({ conversationId, userId }) => {
  socket.to(conversationId).emit("markAsRead", {
    conversationId,
    readBy: userId,
    timestamp: new Date(),
  });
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
