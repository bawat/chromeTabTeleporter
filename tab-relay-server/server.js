// server.js
const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

console.log("Relay Server started on port 8080");

wss.on('connection', function connection(ws) {
  ws.on('message', function incoming(message) {
    const data = JSON.parse(message);
    console.log('Received:', data.type);

    // Broadcast the message to everyone ELSE
    wss.clients.forEach(function each(client) {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  });
});