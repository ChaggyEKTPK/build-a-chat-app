# Build a Chat App

Servidor de chat en tiempo real multiusuario con **Node.js** y **WebSockets**. Usa únicamente los módulos `http` y `fs` de Node junto con la librería `ws`. Es el proyecto de certificación *Build a Chat App* de freeCodeCamp.

## Demo

```bash
npm install
npm start   # http://localhost:3001
```

Abre <http://localhost:3001> en dos pestañas, elige un nombre de usuario en cada una y pulsa **Connect**. Los mensajes se sincronizan al instante entre todos los clientes.

## Funcionalidades

- Servidor HTTP que sirve `public/index.html` y `public/script.js`.
- Servidor WebSocket montado sobre el mismo puerto (`3001`), sin CORS ni puerto adicional.
- Mensajes de sistema cuando un usuario entra o sale del chat.
- Difusión de los mensajes de chat a todos los clientes, incluido el emisor.
- Validación del JSON entrante para que un mensaje malformado no tumbe el proceso.

## Estructura

```
.
├── public/
│   ├── index.html   # interfaz del chat
│   └── script.js    # cliente WebSocket del navegador
├── server.js        # servidor HTTP + WebSocket
├── package.json
└── .gitignore
```

## Cómo funciona

El handshake de WebSocket comienza como una petición HTTP con la cabecera `Upgrade: websocket`. Al pasar `{ server }` a `WebSocketServer`, `ws` intercepta esas peticiones en el evento `'upgrade'`, mientras que las peticiones HTTP normales siguen siendo atendidas por `http.createServer`. El nombre de usuario viaja en el query string:

```
ws://localhost:3001?username=Camper
```

El estado de los clientes conectados lo mantiene `wss.clients`. Cada mensaje se serializa una sola vez y se difunde a los sockets que estén en estado `OPEN`.

## Mensajes

| Tipo | Formato | Cuándo se envía |
|---|---|---|
| `system` | `{ "type": "system", "text": "Camper has joined the chat" }` | Al conectarse o desconectarse un cliente |
| `chat` | `{ "type": "chat", "username": "Camper", "text": "Hola" }` | Cuando un cliente envía un mensaje |

## Requisitos

- Node.js 18 o superior.
- `ws@8` (se instala con `npm install`).

## Créditos

Proyecto de certificación de [freeCodeCamp](https://www.freecodecamp.org/).
