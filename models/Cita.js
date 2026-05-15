const sequelize = require('../config/database');

const Cita = sequelize.define('Cita', {
  id: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fecha: {
    type: sequelize.Sequelize.DATE,
    allowNull: false
  },
  motivo: {
    type: sequelize.Sequelize.ENUM(
      'Consulta General',
      'Seguimiento',
      'Epilepsia',
      'Cefalea/Migraña',
      'Enfermedad de Parkinson',
      'Esclerosis Múltiple',
      'ACV/Ictus',
      'Neuropatía',
      'Trastornos del Sueño',
      'Demencia/Alzheimer',
      'TCE/Traumatismo',
      'Otro'
    ),
    allowNull: false
  },
  estado: {
    type: sequelize.Sequelize.ENUM('pendiente', 'completada', 'cancelada'),
    defaultValue: 'pendiente'
  },
  notas: {
    type: sequelize.Sequelize.TEXT
  },
  // Campos de consulta médica (se llenan al completar la cita)
  tipoConsulta: {
    type: sequelize.Sequelize.STRING
  },
  examenNeurologico: {
    type: sequelize.Sequelize.TEXT,
    comment: 'Examen neurológico detallado'
  },
  diagnostico: {
    type: sequelize.Sequelize.TEXT
  },
  tratamiento: {
    type: sequelize.Sequelize.TEXT
  }
});

module.exports = Cita;
