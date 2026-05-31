const express = require('express');
const db = require('../db');
const { autenticar, apenasAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/produtos — público, lista produtos ativos
router.get('/', (req, res) => {
  const { busca, categoria } = req.query;
  let sql = `SELECT p.*, c.nome as categoria_nome
             FROM produtos p LEFT JOIN categorias c ON p.id_categoria = c.id
             WHERE p.ativo = 1`;
  const params = [];
  if (busca) { sql += ' AND p.nome LIKE ?'; params.push(`%${busca}%`); }
  if (categoria) { sql += ' AND p.id_categoria = ?'; params.push(categoria); }
  sql += ' ORDER BY p.nome';
  res.json(db.prepare(sql).all(...params));
});

// GET /api/produtos/admin — todos (admin)
router.get('/admin', autenticar, apenasAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, c.nome as categoria_nome
    FROM produtos p LEFT JOIN categorias c ON p.id_categoria = c.id
    ORDER BY p.id DESC
  `).all();
  res.json(rows);
});

// GET /api/produtos/:id
router.get('/:id', (req, res) => {
  const p = db.prepare(`SELECT p.*, c.nome as categoria_nome
    FROM produtos p LEFT JOIN categorias c ON p.id_categoria = c.id
    WHERE p.id = ?`).get(req.params.id);
  if (!p) return res.status(404).json({ erro: 'Produto não encontrado' });
  res.json(p);
});

// POST /api/produtos — admin
router.post('/', autenticar, apenasAdmin, (req, res) => {
  const { nome, descricao, preco, estoque, sku, id_categoria } = req.body;
  if (!nome || preco == null || estoque == null || !sku)
    return res.status(400).json({ erro: 'Nome, preço, estoque e SKU são obrigatórios' });

  const existe = db.prepare('SELECT id FROM produtos WHERE sku = ?').get(sku);
  if (existe) return res.status(409).json({ erro: 'SKU já cadastrado' });

  const r = db.prepare(
    'INSERT INTO produtos (nome, descricao, preco, estoque, sku, id_categoria) VALUES (?,?,?,?,?,?)'
  ).run(nome, descricao || null, preco, estoque, sku, id_categoria || null);

  res.status(201).json({ id: r.lastInsertRowid, mensagem: 'Produto cadastrado com sucesso' });
});

// PUT /api/produtos/:id — admin
router.put('/:id', autenticar, apenasAdmin, (req, res) => {
  const { nome, descricao, preco, estoque, sku, id_categoria, ativo } = req.body;
  const p = db.prepare('SELECT id FROM produtos WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ erro: 'Produto não encontrado' });

  if (sku) {
    const outro = db.prepare('SELECT id FROM produtos WHERE sku = ? AND id != ?').get(sku, req.params.id);
    if (outro) return res.status(409).json({ erro: 'SKU já utilizado por outro produto' });
  }

  db.prepare(`UPDATE produtos SET
    nome = COALESCE(?, nome), descricao = COALESCE(?, descricao),
    preco = COALESCE(?, preco), estoque = COALESCE(?, estoque),
    sku = COALESCE(?, sku), id_categoria = COALESCE(?, id_categoria),
    ativo = COALESCE(?, ativo)
    WHERE id = ?`
  ).run(nome, descricao, preco, estoque, sku, id_categoria, ativo, req.params.id);

  res.json({ mensagem: 'Produto atualizado com sucesso' });
});

// DELETE /api/produtos/:id — admin (soft delete)
router.delete('/:id', autenticar, apenasAdmin, (req, res) => {
  db.prepare('UPDATE produtos SET ativo = 0 WHERE id = ?').run(req.params.id);
  res.json({ mensagem: 'Produto desativado com sucesso' });
});

module.exports = router;
