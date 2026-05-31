const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'ecommerce-pie-secret-2026';

function autenticar(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ erro: 'Token não fornecido' });
  const token = header.split(' ')[1];
  try {
    req.usuario = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

function apenasAdmin(req, res, next) {
  if (req.usuario?.perfil !== 'administrador')
    return res.status(403).json({ erro: 'Acesso restrito ao administrador' });
  next();
}

module.exports = { autenticar, apenasAdmin };
