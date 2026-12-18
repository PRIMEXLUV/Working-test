const http = require('http');
const fs = require('fs');
const { spawn } = require('child_process');

const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  fs.readFile(__dirname + '/index.html', (err, data) => {
    if (err) {
      res.writeHead(500);
      return res.end('Error');
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

server.listen(port, () => {
  console.log('Local: http://localhost:' + port);
  startTunnel(port);
});

function startTunnel(port) {
  const t = spawn('cloudflared', ['tunnel', '--url', 'http://localhost:' + port], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const look = (chunk) => {
    const m = String(chunk).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m) console.log('PUBLIC URL: ' + m[0]);
  };
  t.stdout.on('data', look);
  t.stderr.on('data', look);
  t.on('error', () => {
    console.log('cloudflared nahi mila. Sirf local server chal raha hai.');
  });
}
