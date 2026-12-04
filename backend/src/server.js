require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const funcionariosRoutes = require('./routes/funcionarios');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

app.use('/api/funcionarios', funcionariosRoutes);

if (!MONGODB_URI) {
  console.error('MONGODB_URI não definida nas variáveis de ambiente.');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Conectado ao MongoDB');
    app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
  })
  .catch((err) => {
    console.error('Erro ao conectar no MongoDB:', err.message);
    process.exit(1);
  });
