const express = require("express");
const dotenv = require("dotenv"); // 1. Ye add karein

dotenv.config();
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");


// 1. Routes ko Import karein (Ye zaroori hai)
const authRoute = require("./routes/auth"); 

const app = express();

// 2. Middleware
app.use(cors({
  origin: "http://localhost:5173", 
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));



// 3. Database Connection (Yahan apni DB string check karein)
mongoose.connect("mongodb://localhost:27017/matchmate")
  .then(() => console.log("DB Connection Successfull!"))
  .catch((err) => console.log(err));


  app.use(express.json());
  app.use("/uploads", express.static("uploads"));
// 4. Routes ko USE karein (Isse 404 error jayega)
app.use("/api/auth", authRoute); 

const server = http.createServer(app);

// 5. Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
});

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("join_room", (matchId) => {
    socket.join(matchId);
    console.log(`User joined room: ${matchId}`);
  });

  socket.on("send_message", (data) => {
    // Room mein doosre user ko message bhejna
    socket.to(data.matchId).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});


// 6. Server Listen
const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});