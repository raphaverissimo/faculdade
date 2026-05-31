const express = require('express');
const db = require('../db');
const { autenticar, apenasAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/vendas — cliente registra compra
router.post('/', autenticar, (req, res) => {
  const { itens, endereco_entrega, forma_pagamento } = req.body;

  if (!itens || !itens.length)
    return res.status(400).json({ erro: 'Carrinho vazio' });
  if (!endereco_entrega || !forma_pagamento)
    return res.status(400).json({ erro: 'Endereço de entrega e forma de pagamento são obrigatórios' });

  // Valida estoque e calcula total
  const registrar = db.transaction(() => {
    let total = 0;
    const linhas = [];

    for (const item of itens) {
      const prod = db.prepare('SELECT * FROM produtos WHERE id = ? AND ativo = 1').get(item.id_produto);
      if (!prod) throw new Error(`Produto #${item.id_produto} não encontrado`);
      if (prod.estoque < item.quantidade)
        throw new Error(`Estoque insuficiente para "${prod.nome}" (disponível: ${prod.estoque})`);

      const subtotal = prod.preco * item.quantidade;
      total += subtotal;
      linhas.push({ prod, quantidade: item.quantidade, preco_unitario: prod.preco, subtotal });
    }

    const venda = db.prepare(
      'INSERT INTO vendas (id_usuario, valor_total, endereco_entrega, forma_pagamento) VALUES (?,?,?,?)'
    ).run(req.usuario.id, total, endereco_entrega, forma_pagamento);

    for (const l of linhas) {
      db.prepare(
        'INSERT INTO itens_venda (id_venda, id_produto, quantidade, preco_unitario, subtotal) VALUES (?,?,?,?,?)'
      ).run(venda.lastInsertRowid, l.prod.id, l.quantidade, l.preco_unitario, l.subtotal);

      db.prepare('UPDATE produtos SET estoque = estoque - ? WHERE id = ?')
        .run(l.quantidade, l.prod.id);
    }

    return { id: venda.lastInsertRowid, total };
  });

  try {
    const resultado = registrar();
    res.status(201).json({ mensagem: 'Compra realizada com sucesso!', pedido: resultado.id, total: resultado.total });
  } catch (e) {
    res.status(400).json({ erro: e.message });
  }
});

// GET /api/vendas/minhas — histórico do cliente logado
router.get('/minhas', autenticar, (req, res) => {
  const { status, data_inicio, data_fim } = req.query;
  let sql = 'SELECT * FROM vendas WHERE id_usuario = ?';
  const params = [req.usuario.id];
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (data_inicio) { sql += ' AND date(data_venda) >= ?'; params.push(data_inicio); }
  if (data_fim) { sql += ' AND date(data_venda) <= ?'; params.push(data_fim); }
  sql += ' ORDER BY data_venda DESC';
  res.json(db.prepare(sql).all(...params));
});

// GET /api/vendas/:id — detalhes de uma venda (dono ou admin)
router.get('/:id', autenticar, (req, res) => {
  const venda = db.prepare('SELECT * FROM vendas WHERE id = ?').get(req.params.id);
  if (!venda) return res.status(404).json({ erro: 'Pedido não encontrado' });
  if (venda.id_usuario !== req.usuario.id && req.usuario.perfil !== 'administrador')
    return res.status(403).json({ erro: 'Acesso negado' });

  const itens = db.prepare(`
    SELECT iv.*, p.nome as produto_nome, p.sku
    FROM itens_venda iv JOIN produtos p ON iv.id_produto = p.id
    WHERE iv.id_venda = ?
  `).all(req.params.id);

  res.json({ ...venda, itens });
});

// GET /api/vendas — admin: todas as vendas
router.get('/', autenticar, apenasAdmin, (req, res) => {
  const { status } = req.query;
  let sql = `SELECT v.*, u.nome as cliente_nome, u.email as cliente_email
             FROM vendas v JOIN usuarios u ON v.id_usuario = u.id`;
  const params = [];
  if (status) { sql += ' WHERE v.status = ?'; params.push(status); }
  sql += ' ORDER BY v.data_venda DESC';
  res.json(db.prepare(sql).all(...params));
});

// PUT /api/vendas/:id/status — admin atualiza status
router.put('/:id/status', autenticar, apenasAdmin, (req, res) => {
  const { status } = req.body;
  const validos = ['pendente', 'pago', 'enviado', 'concluido', 'cancelado'];
  if (!validos.includes(status)) return res.status(400).json({ erro: 'Status inválido' });

  const venda = db.prepare('SELECT id FROM vendas WHERE id = ?').get(req.params.id);
  if (!venda) return res.status(404).json({ erro: 'Pedido não encontrado' });

  db.prepare('UPDATE vendas SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ mensagem: 'Status atualizado' });
});

module.exports = router;
