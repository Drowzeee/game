 
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.get("/health", (_, res) => res.json({ ok: true }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
const players = {};

io.on("connection", (s) => {
  console.log("client connected", s.id);

  // צור שחקן חדש
  players[s.id] = { id: s.id, x: 400, y: 300 };

  // עדכון מיקום
  s.on("move", (p) => {
    if (players[s.id]) {
      players[s.id].x = p.x;
      players[s.id].y = p.y;
    }
  });

  // ניתוק
  s.on("disconnect", () => {
    delete players[s.id];
    console.log("client disconnected", s.id);
  });
});

// שולח לכולם את מצב השחקנים כל 100ms
setInterval(() => io.emit("state", Object.values(players)), 100);

});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`server on http://localhost:${PORT}`));
