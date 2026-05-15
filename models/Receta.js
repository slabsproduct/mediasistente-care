const sequelize = require('../config/database');

const Receta = sequelize.define('Receta', {
  id: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fechaEmision: {
    type: sequelize.Sequelize.DATE,
    defaultValue: sequelize.Sequelize.NOW
  },
  diagnostico: {
    type: sequelize.Sequelize.TEXT
  },
  medicamentos: {
    type: sequelize.Sequelize.JSONB,
    comment: 'Array de medicamentos: [{nombre, dosis, frecuencia, duracion}]'
  },
  indicaciones: {
    type: sequelize.Sequelize.TEXT
  },
  proximaCita: {
    type: sequelize.Sequelize.DATE
  },
  medicoNombre: {
    type: sequelize.Sequelize.STRING
  },
  medicoApellido: {
    type: sequelize.Sequelize.STRING
  },
  medicoRegistro: {
    type: sequelize.Sequelize.STRING
  }
});

module.exports = Receta;
