import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

const PUBLIC_FILES = {
  '/':           { file: 'index.html', type: 'text/html' },
  '/index.html': { file: 'index.html', type: 'text/html' },
  '/script.js':  { file: 'script.js',  type: 'text/javascript' },
};

// Se crea Server HTTP para servir archivos estáticos y manejar conexiones WebSocket
const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const entry = PUBLIC_FILES[pathname];

  // Si no se encuentra el archivo solicitado, se devuelve un error 404
  if (!entry) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
    return;
  }

  // Se lee el archivo solicitado y se envía como respuesta
  fs.readFile(new URL(`./public/${entry.file}`, import.meta.url), (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal server error');
      return;
    }

    // Se envía el archivo con el tipo de contenido adecuado
    res.writeHead(200, { 'Content-Type': entry.type });
    res.end(data);
  });
});

// Se crea un servidor WebSocket que se asocia con el servidor HTTP
const wss = new WebSocketServer({ server });

// Función para enviar un mensaje a todos los clientes conectados
function broadcast(payload){
    const data = JSON.stringify(payload);
    // Se envía el mensaje a todos los clientes conectados
    for (const client of wss.clients) {
        // Se verifica que el cliente esté abierto antes de enviar el mensaje
        if (client.readyState === client.OPEN) {
            client.send(data);
        }
    }
}

// Se maneja la conexión de un nuevo cliente WebSocket
wss.on('connection', (socket, req) => {
    // Se obtiene el nombre de usuario del parámetro de la URL, o se asigna "Anonymous" si no se proporciona
    const username =
    new URL(req.url, 'http://localhost').searchParams.get('username') || 'Anonymous';

    // Se notifica a todos los clientes que un nuevo usuario se ha unido al chat
    broadcast({ type: 'system', text: `${username} has joined the chat` });

    // Se maneja la recepción de mensajes del cliente
    socket.on('message', (raw) => {
        let msg;
        // Se intenta parsear el mensaje recibido como JSON
        try {
            msg = JSON.parse(raw.toString());
        } catch {
            return;
        }
    // Se verifica que el mensaje tenga un texto válido antes de transmitirlo
    if (typeof msg.text !== 'string') return;

    // Se transmite el mensaje a todos los clientes conectados, incluyendo el nombre de usuario
    broadcast({
        type: 'chat',
        username: msg.username || username,
        text: msg.text
    });
    });

    // Se maneja la desconexión del cliente
    socket.on('close', () => {
        broadcast({ type: 'system', text: `${username} has left the chat` });
    });
});

// Se inicia el servidor HTTP en el puerto especificado
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
