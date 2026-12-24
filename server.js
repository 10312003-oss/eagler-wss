const http = require("node:http");
const httpProxy = require("http-proxy");

const proxy = httpProxy.createProxyServer({
  target: "http://imperiomc.falix.gg:28536",
  changeOrigin: true,
  ws: true,
  xfwd: true,
  timeout: 0,
  proxyTimeout: 0
});

proxy.on("error", (err, req, socket) => {
  console.error("Error hacia Falix:", err.message);
  if (socket && socket.writable) {
    socket.end("HTTP/1.1 502 Bad Gateway\r\nConnection: close\r\n\r\n");
  }
});

const server = http.createServer((req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("Eagler WSS bridge online");
  }

  res.writeHead(426, { "Content-Type": "text/plain" });
  res.end("WebSocket connection required");
});

server.on("upgrade", (req, socket, head) => {
  console.log("WebSocket entrante:", req.url);
  proxy.ws(req, socket, head);
});

server.listen(process.env.PORT || 10000, "0.0.0.0", () => {
  console.log("Eagler WSS bridge iniciado");
});
