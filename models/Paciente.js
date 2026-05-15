const sequelize = require('../config/database');

const Paciente = sequelize.define('Paciente', {
  id: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cedula: {
    type: sequelize.Sequelize.STRING,
    unique: true,
    allowNull: false,
    validate: {
      isValidCedula(value) {
        if (!/^[VE]-\d{7,9}$/.test(value)) {
          throw new Error('Cédula inválida. Formato: V-XXXXXXXX o E-XXXXXXXX');
        }
      }
    }
  },
  nombre: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  apellido: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  fechaNacimiento: {
    type: sequelize.Sequelize.DATEONLY
  },
  sexo: {
    type: sequelize.Sequelize.ENUM('M', 'F'),
    allowNull: true
  },
  telefono: {
    type: sequelize.Sequelize.STRING
  },
  email: {
    type: sequelize.Sequelize.STRING,
    validate: {
      isEmail: true
    }
  },
  direccion: {
    type: sequelize.Sequelize.TEXT
  },
  foto: {
    type: sequelize.Sequelize.STRING
  },
  antecedentes: {
    type: sequelize.Sequelize.TEXT
  },
  alergias: {
    type: sequelize.Sequelize.TEXT
  },
  medicamentosActuales: {
    type: sequelize.Sequelize.TEXT
  },
  comentarios: {
    type: sequelize.Sequelize.TEXT,
    comment: 'Comentarios generales del paciente'
  },
  activo: {
    type: sequelize.Sequelize.BOOLEAN,
    defaultValue: true
  }
});

module.exports = Paciente;
