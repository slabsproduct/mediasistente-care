const jwt = require('jsonwebtoken');
const Medico = require('../models/Medico');

const authMiddleware = async (req, res, next) => {
  try {
    // Verificar si hay token en header o sesión
    let token = req.headers.authorization?.split(' ')[1] || req.session?.token;
    
    if (!token) {
      return res.status(401).json({ message: 'No autorizado - Token requerido' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const medico = await Medico.findByPk(decoded.id);
    
    if (!medico || !medico.activo) {
      return res.status(401).json({ message: 'No autorizado - Usuario no válido' });
    }

    req.medico = medico;
    req.medicoId = medico.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

const adminMiddleware = async (req, res, next) => {
  if (req.medico.rol !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado - Se requiere rol de administrador' });
  }
  next();
};

const loginRequired = (req, res, next) => {
  if (!req.session || !req.session.token) {
    return res.redirect('/auth/login');
  }
  next();
};

module.exports = { authMiddleware, adminMiddleware, loginRequired };
