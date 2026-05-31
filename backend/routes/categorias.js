const express = require('express');
const db = require('../db');
const { autenticar, apenasAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM categorias WHERE ativo = 1 ORDER BY nome').all());
});

router.post('/', autenticar, apenasAdmin, (req, res) => {
  const { nome, descricao } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });
  const r = db.prepare('INSERT INTO categorias (nome, descricao) VALUES (?,?)').run(nome, descricao || null);
  res.status(201).json({ id: r.lastInsertRowid, mensagem: 'Categoria criada' });
});

module.exports = router;
