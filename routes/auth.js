const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Medico = require('../models/Medico');
const { logManual } = require('../middleware/logger');

// Mostrar formulario de login
router.get('/login', (req, res) => {
  if (req.session && req.session.token) {
    return res.redirect('/dashboard');
  }
  res.render('auth/login', { error: null });
});

// Procesar login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.render('auth/login', { error: 'Email y contraseña son requeridos' });
    }

    const medico = await Medico.findOne({ where: { email } });
    
    if (!medico || !medico.activo) {
      logManual(`Intento de login fallido para email: ${email}`, 'WARNING');
      return res.render('auth/login', { error: 'Credenciales inválidas' });
    }

    const passwordValido = await bcrypt.compare(password, medico.password);
    
    if (!passwordValido) {
      logManual(`Contraseña inválida para email: ${email}`, 'WARNING');
      return res.render('auth/login', { error: 'Credenciales inválidas' });
    }

    // Generar token JWT
    const token = jwt.sign(
      { id: medico.id, email: medico.email, rol: medico.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Guardar token en sesión
    req.session.token = token;
    req.session.medicoId = medico.id;
    req.session.medicoNombre = medico.nombre;
    req.session.medicoRol = medico.rol;

    logManual(`Login exitoso: ${email} (${medico.rol})`, 'INFO');
    
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error en login:', error);
    logManual(`Error en login: ${error.message}`, 'ERROR');
    res.render('auth/login', { error: 'Error en el servidor. Intente nuevamente.' });
  }
});

// Logout
router.get('/logout', (req, res) => {
  if (req.session && req.session.token) {
    logManual(`Logout: ${req.session.medicoNombre}`, 'INFO');
  }
  req.session.destroy((err) => {
    if (err) {
      console.error('Error al cerrar sesión:', err);
    }
    res.redirect('/auth/login');
  });
});

module.exports = router;
