-- Schema do E-commerce
-- Execute este arquivo para recriar o banco do zero

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  perfil TEXT NOT NULL DEFAULT 'cliente' CHECK(perfil IN ('administrador','cliente')),
  ativo INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  descricao TEXT,
  ativo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS produtos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  descricao TEXT,
  preco REAL NOT NULL CHECK(preco >= 0),
  estoque INTEGER NOT NULL DEFAULT 0 CHECK(estoque >= 0),
  sku TEXT NOT NULL UNIQUE,
  id_categoria INTEGER REFERENCES categorias(id),
  ativo INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS vendas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL REFERENCES usuarios(id),
  data_venda TEXT NOT NULL DEFAULT (datetime('now')),
  valor_total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK(status IN ('pendente','pago','enviado','concluido','cancelado')),
  endereco_entrega TEXT NOT NULL,
  forma_pagamento TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS itens_venda (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_venda INTEGER NOT NULL REFERENCES vendas(id),
  id_produto INTEGER NOT NULL REFERENCES produtos(id),
  quantidade INTEGER NOT NULL CHECK(quantidade > 0),
  preco_unitario REAL NOT NULL,
  subtotal REAL NOT NULL
);

-- Dados iniciais
INSERT OR IGNORE INTO categorias (nome, descricao) VALUES
  ('Eletrônicos', 'Smartphones, notebooks, acessórios'),
  ('Vestuário', 'Roupas e calçados'),
  ('Casa e Cozinha', 'Utensílios e decoração'),
  ('Esportes', 'Equipamentos e roupas esportivas');

INSERT OR IGNORE INTO usuarios (nome, email, senha_hash, perfil) VALUES
  ('Administrador', 'admin@loja.com', '$2b$10$hvme1SCR9.aYEjMb1uukmeNvzfg8jwE088xgUclAgbg5lnL6RkQjy', 'administrador');

INSERT OR IGNORE INTO produtos (nome, descricao, preco, estoque, sku, id_categoria) VALUES
  ('Fone Bluetooth Pro', 'Fone sem fio com cancelamento de ruído', 299.90, 50, 'ELET-001', 1),
  ('Carregador USB-C 65W', 'Carregador rápido universal', 89.90, 120, 'ELET-002', 1),
  ('Camiseta Básica M', 'Camiseta 100% algodão tamanho M', 49.90, 200, 'VEST-001', 2),
  ('Tênis Esportivo 42', 'Tênis para corrida tamanho 42', 189.90, 30, 'VEST-002', 2),
  ('Jogo de Panelas 5 Peças', 'Antiaderente com tampa de vidro', 349.90, 25, 'CASA-001', 3),
  ('Garrafa Térmica 1L', 'Mantém temperatura por 12h', 79.90, 80, 'ESPT-001', 4);
