
const http = require("node:http");
const httpProxy = require("http-proxy");

const TARGET = "http://167.235.93.185:28536";

const proxy = httpProxy.createProxyServer({
  target: TARGET,
  ws: true,
  changeOrigin: true,
  xfwd: true,
  timeout: 0,
  proxyTimeout: 0
});

proxy.on("error", (err, req, socket) => {
  console.error("FALLO HACIA FALIX:", err.code, err.message);

  if (socket && !socket.destroyed) {
    socket.destroy();
  }
});

proxy.on("open", () => {
  console.log("CONEXION CON FALIX ABIERTA");
});

proxy.on("close", () => {
  console.log("CONEXION CON FALIX CERRADA");
});

const server = http.createServer((req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200, {
      "Content-Type": "text/plain"
    });
    res.end("Eagler WSS bridge online");
    return;
  }

  res.writeHead(426);
  res.end("WebSocket required");
});

server.on("upgrade", (req, socket, head) => {
  console.log("ENTRADA WEBSOCKET:", req.url);
  proxy.ws(req, socket, head);
});

server.listen(process.env.PORT || 10000, "0.0.0.0", () => {
  console.log("PUENTE INICIADO");
  console.log("DESTINO:", TARGET);
});
