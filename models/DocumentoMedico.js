const sequelize = require('../config/database');

const DocumentoMedico = sequelize.define('DocumentoMedico', {
  id: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  tipoDocumento: {
    type: sequelize.Sequelize.ENUM(
      'Laboratorio',
      'Imagen',
      'Receta',
      'Informe',
      'Certificado',
      'Otro'
    ),
    allowNull: false
  },
  descripcion: {
    type: sequelize.Sequelize.TEXT
  },
  archivoRuta: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  archivoNombre: {
    type: sequelize.Sequelize.STRING
  },
  archivoTipo: {
    type: sequelize.Sequelize.STRING
  },
  archivoTamano: {
    type: sequelize.Sequelize.INTEGER
  },
  fechaSubida: {
    type: sequelize.Sequelize.DATE,
    defaultValue: sequelize.Sequelize.NOW
  }
});

module.exports = DocumentoMedico;
