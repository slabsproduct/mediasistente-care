const express = require('express');
const router = express.Router();
const { Paciente } = require('../models');
const { loginRequired } = require('../middleware/auth');
const { uploadFoto } = require('../middleware/upload');
const { logManual } = require('../middleware/logger');
const path = require('path');
const fs = require('fs');

// Middleware para todas las rutas de pacientes
router.use(loginRequired);

// Listar todos los pacientes
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let whereClause = { activo: true };
    
    if (search) {
      const { Op } = require('sequelize');
      whereClause[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { apellido: { [Op.iLike]: `%${search}%` } },
        { cedula: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    const pacientes = await Paciente.findAll({
      where: whereClause,
      order: [['apellido', 'ASC'], ['nombre', 'ASC']]
    });
    
    res.render('pacientes/index', { pacientes, search: search || '' });
  } catch (error) {
    console.error('Error listando pacientes:', error);
    logManual(`Error listando pacientes: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al cargar pacientes' });
  }
});

// Mostrar formulario de creación
router.get('/crear', (req, res) => {
  res.render('pacientes/form', { paciente: null, modo: 'crear' });
});

// Crear nuevo paciente
router.post('/crear', uploadFoto.single('foto'), async (req, res) => {
  try {
    const { cedula, nombre, apellido, fechaNacimiento, sexo, telefono, email, direccion, antecedentes, alergias, medicamentosActuales, comentarios } = req.body;
    
    // Validar formato de cédula
    if (!/^[VE]-\d{7,9}$/.test(cedula)) {
      return res.render('pacientes/form', { 
        paciente: { cedula, nombre, apellido, fechaNacimiento, sexo, telefono, email, direccion, antecedentes, alergias, medicamentosActuales, comentarios },
        modo: 'crear',
        error: 'Cédula inválida. Formato: V-XXXXXXXX o E-XXXXXXXX'
      });
    }
    
    // Verificar si la cédula ya existe
    const existente = await Paciente.findOne({ where: { cedula } });
    if (existente) {
      return res.render('pacientes/form', { 
        paciente: { cedula, nombre, apellido, fechaNacimiento, sexo, telefono, email, direccion, antecedentes, alergias, medicamentosActuales, comentarios },
        modo: 'crear',
        error: 'Ya existe un paciente con esta cédula'
      });
    }
    
    const fotoRuta = req.file ? '/uploads/fotos/' + req.file.filename : null;
    
    const paciente = await Paciente.create({
      cedula,
      nombre,
      apellido,
      fechaNacimiento: fechaNacimiento || null,
      sexo: sexo || null,
      telefono: telefono || null,
      email: email || null,
      direccion: direccion || null,
      foto: fotoRuta,
      antecedentes: antecedentes || null,
      alergias: alergias || null,
      medicamentosActuales: medicamentosActuales || null,
      comentarios: comentarios || null
    });
    
    logManual(`Paciente creado: ${cedula} - ${nombre} ${apellido}`, 'INFO');
    res.redirect(`/pacientes/${cedula}`);
  } catch (error) {
    console.error('Error creando paciente:', error);
    logManual(`Error creando paciente: ${error.message}`, 'ERROR');
    res.render('pacientes/form', { 
      paciente: req.body,
      modo: 'crear',
      error: 'Error al crear el paciente. Verifique los datos.'
    });
  }
});

// Ver detalle de paciente
router.get('/:cedula', async (req, res) => {
  try {
    const paciente = await Paciente.findOne({ where: { cedula: req.params.cedula } });
    
    if (!paciente) {
      return res.status(404).render('error', { message: 'Paciente no encontrado' });
    }
    
    const { Cita, HistorialMedico, DocumentoMedico } = require('../models');
    
    const [citas, historiales, documentos] = await Promise.all([
      Cita.findAll({ where: { pacienteId: paciente.id }, order: [['fecha', 'DESC']] }),
      HistorialMedico.findAll({ where: { pacienteId: paciente.id }, order: [['fechaConsulta', 'DESC']] }),
      DocumentoMedico.findAll({ where: { pacienteId: paciente.id }, order: [['fechaSubida', 'DESC']] })
    ]);
    
    res.render('pacientes/detalle', { 
      paciente,
      citas,
      historiales,
      documentos,
      tab: req.query.tab || 'datos'
    });
  } catch (error) {
    console.error('Error viendo paciente:', error);
    logManual(`Error viendo paciente ${req.params.cedula}: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al cargar datos del paciente' });
  }
});

// Mostrar formulario de edición
router.get('/:cedula/editar', async (req, res) => {
  try {
    const paciente = await Paciente.findOne({ where: { cedula: req.params.cedula } });
    
    if (!paciente) {
      return res.status(404).render('error', { message: 'Paciente no encontrado' });
    }
    
    res.render('pacientes/form', { paciente, modo: 'editar' });
  } catch (error) {
    console.error('Error cargando formulario de edición:', error);
    res.status(500).render('error', { message: 'Error al cargar datos del paciente' });
  }
});

// Actualizar paciente
router.post('/:cedula/actualizar', uploadFoto.single('foto'), async (req, res) => {
  try {
    const { cedula } = req.params;
    const { nombre, apellido, fechaNacimiento, sexo, telefono, email, direccion, antecedentes, alergias, medicamentosActuales, comentarios } = req.body;
    
    const paciente = await Paciente.findOne({ where: { cedula } });
    
    if (!paciente) {
      return res.status(404).render('error', { message: 'Paciente no encontrado' });
    }
    
    // Si se subió una nueva foto, eliminar la anterior
    if (req.file && paciente.foto) {
      const fotoAnterior = path.join(__dirname, '..', paciente.foto);
      if (fs.existsSync(fotoAnterior)) {
        fs.unlinkSync(fotoAnterior);
      }
    }
    
    await paciente.update({
      nombre,
      apellido,
      fechaNacimiento: fechaNacimiento || null,
      sexo: sexo || null,
      telefono: telefono || null,
      email: email || null,
      direccion: direccion || null,
      foto: req.file ? '/uploads/fotos/' + req.file.filename : paciente.foto,
      antecedentes: antecedentes || null,
      alergias: alergias || null,
      medicamentosActuales: medicamentosActuales || null,
      comentarios: comentarios || null
    });
    
    logManual(`Paciente actualizado: ${cedula}`, 'INFO');
    res.redirect(`/pacientes/${cedula}`);
  } catch (error) {
    console.error('Error actualizando paciente:', error);
    logManual(`Error actualizando paciente: ${error.message}`, 'ERROR');
    res.render('pacientes/form', { 
      paciente: { ...req.body, cedula: req.params.cedula },
      modo: 'editar',
      error: 'Error al actualizar el paciente'
    });
  }
});

// Eliminar paciente (soft delete)
router.post('/:cedula/eliminar', async (req, res) => {
  try {
    const { cedula } = req.params;
    const paciente = await Paciente.findOne({ where: { cedula } });
    
    if (!paciente) {
      return res.status(404).render('error', { message: 'Paciente no encontrado' });
    }
    
    await paciente.update({ activo: false });
    logManual(`Paciente eliminado (soft): ${cedula}`, 'INFO');
    res.redirect('/pacientes');
  } catch (error) {
    console.error('Error eliminando paciente:', error);
    logManual(`Error eliminando paciente: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al eliminar el paciente' });
  }
});

module.exports = router;
