const express = require("express");
const app = express();
const http = require("http");
const server = http.createServer(app);
const WebSocket = require("ws");
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

let players = {};

wss.on("connection", (ws) => {
  const id = Math.random().toString(36).slice(2, 9);
  players[id] = { id, x: 2000, y: 2000, mass: 550, name: "Oyuncu" };

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg);
      if (data.type === "input") {
        players[id].x = data.x ?? players[id].x;
        players[id].y = data.y ?? players[id].y;
        players[id].mass = data.mass ?? players[id].mass;
      } else if (data.type === "join") {
        players[id].name = data.name || players[id].name;
      }
    } catch (e) {}
  });

  ws.on("close", () => {
    delete players[id];
  });
});

setInterval(() => {
  const payload = JSON.stringify({
    type: "snapshot",
    players: Object.values(players)
  });
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN) c.send(payload);
  });
}, 50);

const port = process.env.PORT || 3000;
server.listen(port, () => console.log("Server running on", port));
