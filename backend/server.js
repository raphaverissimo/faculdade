const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve o frontend estático
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Rotas da API
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/produtos',   require('./routes/produtos'));
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/vendas',     require('./routes/vendas'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Qualquer rota desconhecida serve o frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Só inicia após o banco estar pronto
db.onReady(() => {
  app.listen(PORT, () => {
    console.log(`\n🛒  ShopPIE rodando em http://localhost:${PORT}`);
    console.log(`\n    Admin: admin@loja.com / admin123\n`);
  });
});
