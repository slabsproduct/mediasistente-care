const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const Medico = sequelize.define('Medico', {
  id: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: sequelize.Sequelize.STRING,
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  nombre: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  apellido: {
    type: sequelize.Sequelize.STRING,
    allowNull: false
  },
  rol: {
    type: sequelize.Sequelize.ENUM('admin', 'viewer'),
    defaultValue: 'viewer'
  },
  activo: {
    type: sequelize.Sequelize.BOOLEAN,
    defaultValue: true
  }
}, {
  hooks: {
    beforeCreate: async (medico) => {
      if (medico.password) {
        const salt = await bcrypt.genSalt(10);
        medico.password = await bcrypt.hash(medico.password, salt);
      }
    },
    beforeUpdate: async (medico) => {
      if (medico.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        medico.password = await bcrypt.hash(medico.password, salt);
      }
    }
  }
});

module.exports = Medico;
