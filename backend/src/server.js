const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const validacaoRoutes = require('./routes/validacao');
const documentosRoutes = require('./routes/documentos');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

app.use('/storage', express.static(path.join(__dirname, '..', 'storage')));

app.use('/api', validacaoRoutes);
app.use('/api', documentosRoutes);

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend em execução.'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor backend iniciado em http://localhost:${PORT}`);
});
