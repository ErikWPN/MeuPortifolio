const http = require("http"), fs = require("fs"), path = require("path");
const raiz = process.argv[2];
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".pdf": "application/pdf", ".mp4": "video/mp4", ".woff2": "font/woff2", ".json": "application/json" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(raiz, path.normalize(p));
  if (!f.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end("404"); }
    res.writeHead(200, { "Content-Type": tipos[path.extname(f)] || "application/octet-stream" }); res.end(d);
  });
}).listen(5180, "127.0.0.1", () => console.log("ok http://127.0.0.1:5180"));


