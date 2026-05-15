const express = require('express');
const router = express.Router();
const { loginRequired } = require('../middleware/auth');

router.use(loginRequired);

// Dashboard principal
router.get('/', async (req, res) => {
  try {
    const { Paciente, Cita, HistorialMedico } = require('../models');
    const { Op } = require('sequelize');
    
    // Contadores generales
    const totalPacientes = await Paciente.count({ where: { activo: true } });
    const totalCitasPendientes = await Cita.count({ where: { estado: 'pendiente' } });
    const totalConsultas = await HistorialMedico.count();
    
    // Citas próximas (hoy y mañana)
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);
    
    const citasProximas = await Cita.findAll({
      where: {
        fecha: { [Op.between]: [hoy, manana] },
        estado: 'pendiente'
      },
      include: [{ 
        model: Paciente, 
        as: 'paciente', 
        attributes: ['cedula', 'nombre', 'apellido'] 
      }],
      order: [['fecha', 'ASC']],
      limit: 5
    });
    
    // Últimos pacientes registrados
    const pacientesRecientes = await Paciente.findAll({
      where: { activo: true },
      order: [['createdAt', 'DESC']],
      limit: 5
    });
    
    res.render('dashboard', {
      totalPacientes,
      totalCitasPendientes,
      totalConsultas,
      citasProximas,
      pacientesRecientes
    });
  } catch (error) {
    console.error('Error cargando dashboard:', error);
    res.status(500).render('error', { message: 'Error al cargar el dashboard' });
  }
});

module.exports = router;
