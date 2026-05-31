const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'ecommerce-pie-secret-2026';

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.status(400).json({ erro: 'Email e senha obrigatórios' });

  const usuario = db.prepare('SELECT * FROM usuarios WHERE email = ? AND ativo = 1').get(email);
  if (!usuario) return res.status(401).json({ erro: 'Credenciais inválidas' });

  const ok = await bcrypt.compare(senha, usuario.senha_hash);
  if (!ok) return res.status(401).json({ erro: 'Credenciais inválidas' });

  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
    SECRET,
    { expiresIn: '8h' }
  );
  res.json({ token, perfil: usuario.perfil, nome: usuario.nome });
});

// POST /api/auth/cadastro
router.post('/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body;
  if (!nome || !email || !senha) return res.status(400).json({ erro: 'Todos os campos são obrigatórios' });
  if (senha.length < 6) return res.status(400).json({ erro: 'Senha deve ter ao menos 6 caracteres' });

  const existe = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email);
  if (existe) return res.status(409).json({ erro: 'E-mail já cadastrado' });

  const hash = await bcrypt.hash(senha, 10);
  const result = db.prepare(
    'INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES (?, ?, ?, ?)'
  ).run(nome, email, hash, 'cliente');

  const token = jwt.sign(
    { id: result.lastInsertRowid, nome, email, perfil: 'cliente' },
    SECRET,
    { expiresIn: '8h' }
  );
  res.status(201).json({ token, perfil: 'cliente', nome });
});

module.exports = router;
