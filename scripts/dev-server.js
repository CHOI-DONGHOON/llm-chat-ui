// Minimal local dev server (no Vercel CLI required).
// Serves index.html and proxies POST /api/chat to the same handler used in production.
// Usage: node scripts/dev-server.js   (reads ANTHROPIC_API_KEY from the environment)
//
// Kept out of the project root on purpose: Vercel's zero-config detection
// treats a root-level server.js as "this is a custom Node server" and skips
// the normal static-file + /api serverless-function deployment, which broke
// production. Living under scripts/ keeps it out of that detection.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import chatHandler from "../api/chat.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..");
const PORT = process.env.PORT || 3000;

// Load .env manually (no extra dependency).
const envPath = path.join(projectRoot, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

function serveStatic(req, res) {
  const filePath = path.join(projectRoot, req.url === "/" ? "index.html" : req.url);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath);
    const type = ext === ".html" ? "text/html" : ext === ".js" ? "text/javascript" : "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      req.body = body ? JSON.parse(body) : {};
      const fakeRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        setHeader() {},
        json(payload) {
          res.writeHead(this.statusCode, { "content-type": "application/json" });
          res.end(JSON.stringify(payload));
        },
      };
      await chatHandler(req, fakeRes);
    });
    return;
  }
  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`http://localhost:${PORT} 에서 실행 중입니다. (ANTHROPIC_API_KEY 설정 여부: ${Boolean(process.env.ANTHROPIC_API_KEY)})`);
});
