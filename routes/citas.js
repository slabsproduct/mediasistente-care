const express = require('express');
const router = express.Router();
const { Cita, Paciente, Medico } = require('../models');
const { loginRequired } = require('../middleware/auth');
const { logManual } = require('../middleware/logger');

router.use(loginRequired);

// Ver todas las citas (agenda)
router.get('/', async (req, res) => {
  try {
    const { estado, fecha } = req.query;
    let whereClause = {};
    
    if (estado) {
      whereClause.estado = estado;
    }
    
    if (fecha) {
      const inicioDia = new Date(fecha);
      inicioDia.setHours(0, 0, 0, 0);
      const finDia = new Date(fecha);
      finDia.setHours(23, 59, 59, 999);
      whereClause.fecha = { [require('sequelize').Op.between]: [inicioDia, finDia] };
    }
    
    const citas = await Cita.findAll({
      where: whereClause,
      include: [
        { model: Paciente, as: 'paciente', attributes: ['id', 'cedula', 'nombre', 'apellido'] },
        { model: Medico, as: 'medico', attributes: ['id', 'nombre', 'apellido'] }
      ],
      order: [['fecha', 'ASC']]
    });
    
    res.render('citas/index', { 
      citas,
      filtroEstado: estado || '',
      filtroFecha: fecha || ''
    });
  } catch (error) {
    console.error('Error listando citas:', error);
    logManual(`Error listando citas: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al cargar citas' });
  }
});

// Mostrar formulario de creación
router.get('/crear', async (req, res) => {
  try {
    const pacientes = await Paciente.findAll({
      where: { activo: true },
      order: [['apellido', 'ASC'], ['nombre', 'ASC']]
    });
    
    res.render('citas/form', { cita: null, pacientes, modo: 'crear' });
  } catch (error) {
    console.error('Error cargando formulario de cita:', error);
    res.status(500).render('error', { message: 'Error al cargar datos' });
  }
});

// Crear nueva cita
router.post('/crear', async (req, res) => {
  try {
    const { pacienteId, fecha, motivo, notas } = req.body;
    
    const cita = await Cita.create({
      pacienteId,
      medicoId: req.medicoId,
      fecha,
      motivo,
      notas: notas || null,
      estado: 'pendiente'
    });
    
    logManual(`Cita creada: ID ${cita.id} - Paciente ID ${pacienteId}`, 'INFO');
    res.redirect('/citas');
  } catch (error) {
    console.error('Error creando cita:', error);
    logManual(`Error creando cita: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al crear la cita' });
  }
});

// Ver detalle de cita
router.get('/:id', async (req, res) => {
  try {
    const cita = await Cita.findByPk(req.params.id, {
      include: [
        { model: Paciente, as: 'paciente' },
        { model: Medico, as: 'medico' }
      ]
    });
    
    if (!cita) {
      return res.status(404).render('error', { message: 'Cita no encontrada' });
    }
    
    res.render('citas/detalle', { cita });
  } catch (error) {
    console.error('Error viendo cita:', error);
    res.status(500).render('error', { message: 'Error al cargar cita' });
  }
});

// Mostrar formulario de edición/completar cita
router.get('/:id/editar', async (req, res) => {
  try {
    const cita = await Cita.findByPk(req.params.id, {
      include: [{ model: Paciente, as: 'paciente' }]
    });
    
    if (!cita) {
      return res.status(404).render('error', { message: 'Cita no encontrada' });
    }
    
    const pacientes = await Paciente.findAll({
      where: { activo: true },
      order: [['apellido', 'ASC'], ['nombre', 'ASC']]
    });
    
    res.render('citas/form', { cita, pacientes, modo: 'editar' });
  } catch (error) {
    console.error('Error cargando formulario de edición:', error);
    res.status(500).render('error', { message: 'Error al cargar cita' });
  }
});

// Actualizar cita (incluye completar consulta)
router.post('/:id/actualizar', async (req, res) => {
  try {
    const { id } = req.params;
    const { pacienteId, fecha, motivo, estado, notas, tipoConsulta, examenNeurologico, diagnostico, tratamiento } = req.body;
    
    const cita = await Cita.findByPk(id);
    
    if (!cita) {
      return res.status(404).render('error', { message: 'Cita no encontrada' });
    }
    
    await cita.update({
      pacienteId: pacienteId || cita.pacienteId,
      fecha: fecha || cita.fecha,
      motivo: motivo || cita.motivo,
      estado: estado || cita.estado,
      notas: notas || null,
      tipoConsulta: tipoConsulta || null,
      examenNeurologico: examenNeurologico || null,
      diagnostico: diagnostico || null,
      tratamiento: tratamiento || null
    });
    
    logManual(`Cita actualizada: ID ${id} - Estado: ${estado}`, 'INFO');
    res.redirect('/citas');
  } catch (error) {
    console.error('Error actualizando cita:', error);
    logManual(`Error actualizando cita: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al actualizar la cita' });
  }
});

// Eliminar cita
router.post('/:id/eliminar', async (req, res) => {
  try {
    const cita = await Cita.findByPk(req.params.id);
    
    if (!cita) {
      return res.status(404).render('error', { message: 'Cita no encontrada' });
    }
    
    await cita.destroy();
    logManual(`Cita eliminada: ID ${req.params.id}`, 'INFO');
    res.redirect('/citas');
  } catch (error) {
    console.error('Error eliminando cita:', error);
    logManual(`Error eliminando cita: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al eliminar la cita' });
  }
});

module.exports = router;
