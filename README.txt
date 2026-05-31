============================================================
  ShopPIE – Sistema E-commerce
  PIE I – Análise e Desenvolvimento de Sistemas – 2026
  Aluno: Raphael Veríssimo Lourenço
============================================================

COMO RODAR O SISTEMA
--------------------

Pré-requisito: Node.js instalado (https://nodejs.org)

1. Abra o terminal (PowerShell ou CMD) na pasta do projeto

2. Entre na pasta do backend e instale as dependências:

   cd backend
   npm install

3. Inicie o servidor:

   node server.js

4. Abra o navegador em:

   http://localhost:3001

PRONTO! O sistema já abre com produtos de exemplo.

------------------------------------------------------------
ACESSO ADMIN (padrão)
  E-mail: admin@loja.com
  Senha:  admin123

CRIAR CONTA DE CLIENTE
  Clique em "Criar Conta" na tela de login.
------------------------------------------------------------

FUNCIONALIDADES IMPLEMENTADAS
------------------------------
[x] Cadastro de produtos (admin)
[x] Edição e desativação de produtos
[x] Registro de vendas (cliente finaliza compra)
[x] Consulta de compras realizadas (Meus Pedidos)
[x] Atualização de status de pedidos (admin)
[x] Dashboard com KPIs e pedidos pendentes
[x] Autenticação JWT com perfis (admin / cliente)
[x] Carrinho de compras persistente
[x] Filtros por categoria, status e período

ESTRUTURA DO PROJETO
---------------------
ecommerce/
├── backend/
│   ├── server.js          # Ponto de entrada da API
│   ├── db.js              # Conexão com SQLite
│   ├── routes/
│   │   ├── auth.js        # Login e cadastro
│   │   ├── produtos.js    # CRUD de produtos
│   │   ├── categorias.js  # Listagem de categorias
│   │   └── vendas.js      # Registro e consulta de vendas
│   └── middleware/
│       └── auth.js        # Validação JWT
├── frontend/
│   ├── index.html         # Login / Cadastro
│   ├── catalogo.html      # Catálogo de produtos + carrinho
│   ├── checkout.html      # Finalização de compra
│   ├── pedidos.html       # Meus Pedidos (cliente)
│   ├── admin/
│   │   ├── dashboard.html # Painel admin com KPIs
│   │   ├── produtos.html  # Cadastro de produtos
│   │   └── vendas.html    # Gestão de vendas
│   ├── css/style.css
│   └── js/api.js
├── database/
│   ├── schema.sql         # Script de criação das tabelas
│   └── ecommerce.db       # Banco SQLite (gerado ao rodar)
└── README.txt             # Este arquivo

TECNOLOGIAS UTILIZADAS
-----------------------
- Backend:  Node.js + Express
- Banco:    SQLite (better-sqlite3)
- Auth:     JWT + bcrypt
- Frontend: HTML5 + CSS3 + JavaScript puro
============================================================
