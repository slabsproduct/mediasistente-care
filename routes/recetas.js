const express = require('express');
const router = express.Router();
const { Receta, Paciente, Medico } = require('../models');
const { loginRequired } = require('../middleware/auth');
const { logManual } = require('../middleware/logger');

router.use(loginRequired);

// Listar recetas de un paciente
router.get('/paciente/:pacienteId', async (req, res) => {
  try {
    const recetas = await Receta.findAll({
      where: { pacienteId: req.params.pacienteId },
      include: [{ model: Medico, as: 'medico' }],
      order: [['fechaEmision', 'DESC']]
    });
    
    const paciente = await Paciente.findByPk(req.params.pacienteId);
    
    res.render('recetas/index', { recetas, paciente });
  } catch (error) {
    console.error('Error listando recetas:', error);
    logManual(`Error listando recetas: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al cargar recetas' });
  }
});

// Mostrar formulario de creación
router.get('/crear/:pacienteId', async (req, res) => {
  try {
    const paciente = await Paciente.findByPk(req.params.pacienteId);
    
    if (!paciente) {
      return res.status(404).render('error', { message: 'Paciente no encontrado' });
    }
    
    const medico = await Medico.findByPk(req.medicoId);
    
    res.render('recetas/form', { 
      receta: null, 
      paciente,
      medico,
      modo: 'crear' 
    });
  } catch (error) {
    console.error('Error cargando formulario de receta:', error);
    res.status(500).render('error', { message: 'Error al cargar datos' });
  }
});

// Crear nueva receta
router.post('/crear', async (req, res) => {
  try {
    const { 
      pacienteId, 
      diagnostico, 
      medicamentos, 
      indicaciones, 
      proximaCita 
    } = req.body;
    
    const medico = await Medico.findByPk(req.medicoId);
    
    // Parsear medicamentos (viene como string JSON del formulario)
    const medicamentosArray = typeof medicamentos === 'string' 
      ? JSON.parse(medicamentos) 
      : medicamentos;
    
    const receta = await Receta.create({
      pacienteId,
      medicoId: req.medicoId,
      diagnostico: diagnostico || null,
      medicamentos: medicamentosArray || [],
      indicaciones: indicaciones || null,
      proximaCita: proximaCita || null,
      medicoNombre: medico.nombre,
      medicoApellido: medico.apellido,
      medicoRegistro: 'MP-' + medico.id // Simulado, en producción usar registro real
    });
    
    logManual(`Receta creada: ID ${receta.id} - Paciente ID ${pacienteId}`, 'INFO');
    res.redirect(`/recetas/${receta.id}/imprimir`);
  } catch (error) {
    console.error('Error creando receta:', error);
    logManual(`Error creando receta: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al crear la receta' });
  }
});

// Ver receta
router.get('/:id', async (req, res) => {
  try {
    const receta = await Receta.findByPk(req.params.id, {
      include: [
        { model: Paciente, as: 'paciente' },
        { model: Medico, as: 'medico' }
      ]
    });
    
    if (!receta) {
      return res.status(404).render('error', { message: 'Receta no encontrada' });
    }
    
    res.render('recetas/detalle', { receta });
  } catch (error) {
    console.error('Error viendo receta:', error);
    res.status(500).render('error', { message: 'Error al cargar receta' });
  }
});

// Imprimir receta (vista especial para PDF/print)
router.get('/:id/imprimir', async (req, res) => {
  try {
    const receta = await Receta.findByPk(req.params.id, {
      include: [
        { model: Paciente, as: 'paciente' },
        { model: Medico, as: 'medico' }
      ]
    });
    
    if (!receta) {
      return res.status(404).render('error', { message: 'Receta no encontrada' });
    }
    
    res.render('recetas/imprimir', { receta });
  } catch (error) {
    console.error('Error imprimiendo receta:', error);
    res.status(500).render('error', { message: 'Error al preparar impresión' });
  }
});

// Eliminar receta
router.post('/:id/eliminar', async (req, res) => {
  try {
    const receta = await Receta.findByPk(req.params.id);
    
    if (!receta) {
      return res.status(404).render('error', { message: 'Receta no encontrada' });
    }
    
    await receta.destroy();
    logManual(`Receta eliminada: ID ${req.params.id}`, 'INFO');
    res.redirect(`/pacientes/${receta.pacienteId}`);
  } catch (error) {
    console.error('Error eliminando receta:', error);
    logManual(`Error eliminando receta: ${error.message}`, 'ERROR');
    res.status(500).render('error', { message: 'Error al eliminar la receta' });
  }
});

module.exports = router;
