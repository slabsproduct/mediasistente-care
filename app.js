const express = require('express');
const path = require('path');
const exphbs = require('express-handlebars');
const session = require('express-session');
const { sequelize } = require('./models');
const { logger } = require('./middleware/logger');
require('dotenv').config();

// Importar rutas
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const pacientesRoutes = require('./routes/pacientes');
const citasRoutes = require('./routes/citas');
const documentosRoutes = require('./routes/documentos');
const recetasRoutes = require('./routes/recetas');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar Handlebars con helpers personalizados
const hbs = exphbs.create({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials'),
  helpers: {
    // Helper para comparación de igualdad
    eq: function(a, b) {
      return a === b;
    },
    // Helper para formato de fecha
    formatFecha: function(fecha) {
      if (!fecha) return '';
      const date = new Date(fecha);
      return date.toLocaleDateString('es-VE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    },
    // Helper para formato de hora
    formatHora: function(fecha) {
      if (!fecha) return '';
      const date = new Date(fecha);
      return date.toLocaleTimeString('es-VE', {
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    // Helper para formato de fecha y hora completa
    formatDateTime: function(fecha) {
      if (!fecha) return '';
      const date = new Date(fecha);
      return date.toLocaleString('es-VE');
    },
    // Helper para mayúsculas
    upper: function(str) {
      return str ? str.toUpperCase() : '';
    },
    // Helper para condicional "if greater than"
    if_gt: function(a, b, options) {
      if (a > b) {
        return options.fn(this);
      }
      return options.inverse(this);
    },
    // Helper para JSON stringify
    json: function(context) {
      return JSON.stringify(context);
    }
  }
});

app.engine('.hbs', hbs.engine);
app.set('view engine', '.hbs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(logger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configuración de sesión
app.use(session({
  secret: process.env.JWT_SECRET || 'secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000 // 8 horas
  }
}));

// Middleware para pasar variables de sesión a todas las vistas
app.use((req, res, next) => {
  res.locals.session = req.session;
  res.locals.medicoNombre = req.session.medicoNombre || null;
  res.locals.medicoRol = req.session.medicoRol || null;
  next();
});

// Rutas
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/pacientes', pacientesRoutes);
app.use('/citas', citasRoutes);
app.use('/documentos', documentosRoutes);
app.use('/recetas', recetasRoutes);

// Ruta raíz - redirigir a login o dashboard
app.get('/', (req, res) => {
  if (req.session && req.session.token) {
    return res.redirect('/dashboard');
  }
  res.redirect('/auth/login');
});

// Página de error 404
app.use((req, res) => {
  res.status(404).render('error', { 
    message: 'Página no encontrada',
    error: { status: 404 }
  });
});

// Manejador de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).render('error', {
    message: err.message || 'Error en el servidor',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Sincronizar base de datos y iniciar servidor
const startServer = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('✅ Base de datos sincronizada correctamente');
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📋 Modo: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
