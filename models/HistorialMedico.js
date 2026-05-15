const sequelize = require('../config/database');

const HistorialMedico = sequelize.define('HistorialMedico', {
  id: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fechaConsulta: {
    type: sequelize.Sequelize.DATE,
    defaultValue: sequelize.Sequelize.NOW
  },
  tipoConsulta: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  motivoConsulta: {
    type: sequelize.Sequelize.TEXT
  },
  examenNeurologico: {
    type: sequelize.Sequelize.TEXT,
    comment: 'Examen neurológico detallado: estado mental, pares craneales, fuerza muscular, reflejos, sensibilidad, coordinación, marcha'
  },
  diagnostico: {
    type: sequelize.Sequelize.TEXT,
    allowNull: false
  },
  tratamiento: {
    type: sequelize.Sequelize.TEXT
  },
  observaciones: {
    type: sequelize.Sequelize.TEXT
  }
});

module.exports = HistorialMedico;
