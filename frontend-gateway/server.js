// Gateway: recebe as requisicoes externas e encaminha /api ao App Server.
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const os = require('node:os');
require('dotenv').config();

const app = express();
const APP_SERVER_URL = process.env.APP_SERVER_URL || 'http://10.0.1.20:4000';

// Identifica o Pod que respondeu, permitindo demonstrar o balanceamento.
app.use((req, res, next) => {
  res.setHeader('X-Frontend-Pod', os.hostname());
  next();
});
app.get('/health', (req, res) => {
  res.json({ status: 'ok', role: 'frontend-gateway', forwardingTo: APP_SERVER_URL, pod: os.hostname() });
});
app.use('/api', createProxyMiddleware({ target: APP_SERVER_URL, changeOrigin: true }));
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Front-End Gateway rodando na porta ${PORT}, encaminhando /api -> ${APP_SERVER_URL}`);
});
