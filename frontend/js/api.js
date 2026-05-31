const API = 'http://localhost:3001/api';

function getToken() { return localStorage.getItem('token'); }
function getUsuario() {
  try { return JSON.parse(localStorage.getItem('usuario')); } catch { return null; }
}
function isAdmin() { return getUsuario()?.perfil === 'administrador'; }

async function req(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  const token = getToken();
  if (token) opts.headers['Authorization'] = 'Bearer ' + token;
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(API + path, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.erro || 'Erro na requisição');
  return data;
}

const api = {
  login:   (email, senha)      => req('POST', '/auth/login',   { email, senha }),
  cadastro:(nome, email, senha)=> req('POST', '/auth/cadastro',{ nome, email, senha }),

  produtos:    (q)   => req('GET', '/produtos' + (q ? '?'+q : '')),
  produtosAdmin:()   => req('GET', '/produtos/admin'),
  produto:     (id)  => req('GET', '/produtos/' + id),
  criarProduto:(d)   => req('POST','/produtos', d),
  editarProduto:(id,d)=>req('PUT', '/produtos/'+id, d),
  excluirProduto:(id)=> req('DELETE','/produtos/'+id),

  categorias: ()     => req('GET', '/categorias'),

  registrarVenda:(d) => req('POST','/vendas', d),
  minhasVendas:(q)   => req('GET', '/vendas/minhas' + (q ? '?'+q : '')),
  detalhesVenda:(id) => req('GET', '/vendas/' + id),
  todasVendas:(q)    => req('GET', '/vendas' + (q ? '?'+q : '')),
  atualizarStatus:(id,status) => req('PUT', '/vendas/'+id+'/status', { status }),
};

// Carrinho (localStorage)
const carrinho = {
  get() { try { return JSON.parse(localStorage.getItem('carrinho')) || []; } catch { return []; } },
  save(itens) { localStorage.setItem('carrinho', JSON.stringify(itens)); },
  add(produto, qtd=1) {
    const itens = this.get();
    const idx = itens.findIndex(i => i.id_produto === produto.id);
    if (idx >= 0) itens[idx].quantidade += qtd;
    else itens.push({ id_produto: produto.id, nome: produto.nome, preco: produto.preco, quantidade: qtd });
    this.save(itens);
  },
  remove(id_produto) { this.save(this.get().filter(i => i.id_produto !== id_produto)); },
  atualizar(id_produto, qtd) {
    if (qtd <= 0) return this.remove(id_produto);
    const itens = this.get();
    const idx = itens.findIndex(i => i.id_produto === id_produto);
    if (idx >= 0) { itens[idx].quantidade = qtd; this.save(itens); }
  },
  limpar() { localStorage.removeItem('carrinho'); },
  total() { return this.get().reduce((s,i) => s + i.preco * i.quantidade, 0); },
  count() { return this.get().reduce((s,i) => s + i.quantidade, 0); },
};

function toast(msg, tipo='success') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.borderLeft = `4px solid ${tipo==='success'?'#16a34a':'#dc2626'}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function fmtMoeda(v) { return 'R$ ' + Number(v).toFixed(2).replace('.',','); }
function fmtData(s)  { return new Date(s).toLocaleDateString('pt-BR'); }

function requireAuth() {
  if (!getToken()) { window.location.href = '/index.html'; return false; }
  return true;
}
function requireAdmin() {
  if (!requireAuth()) return false;
  if (!isAdmin()) { window.location.href = '/catalogo.html'; return false; }
  return true;
}
