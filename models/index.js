const sequelize = require('../config/database');
const Paciente = require('./Paciente');
const Cita = require('./Cita');
const HistorialMedico = require('./HistorialMedico');
const DocumentoMedico = require('./DocumentoMedico');
const Receta = require('./Receta');
const Medico = require('./Medico');

// Relaciones Paciente - Cita
Paciente.hasMany(Cita, { foreignKey: 'pacienteId', as: 'citas' });
Cita.belongsTo(Paciente, { foreignKey: 'pacienteId', as: 'paciente' });

// Relaciones Paciente - HistorialMedico
Paciente.hasMany(HistorialMedico, { foreignKey: 'pacienteId', as: 'historiales' });
HistorialMedico.belongsTo(Paciente, { foreignKey: 'pacienteId', as: 'paciente' });

// Relaciones Paciente - DocumentoMedico
Paciente.hasMany(DocumentoMedico, { foreignKey: 'pacienteId', as: 'documentos' });
DocumentoMedico.belongsTo(Paciente, { foreignKey: 'pacienteId', as: 'paciente' });

// Relaciones HistorialMedico - DocumentoMedico (opcional)
HistorialMedico.hasMany(DocumentoMedico, { foreignKey: 'historialId', as: 'documentosHistorial' });
DocumentoMedico.belongsTo(HistorialMedico, { foreignKey: 'historialId', as: 'historial' });

// Relaciones Paciente - Receta
Paciente.hasMany(Receta, { foreignKey: 'pacienteId', as: 'recetas' });
Receta.belongsTo(Paciente, { foreignKey: 'pacienteId', as: 'paciente' });

// Relaciones Medico - Cita
Medico.hasMany(Cita, { foreignKey: 'medicoId', as: 'citas' });
Cita.belongsTo(Medico, { foreignKey: 'medicoId', as: 'medico' });

// Relaciones Medico - HistorialMedico
Medico.hasMany(HistorialMedico, { foreignKey: 'medicoId', as: 'historiales' });
HistorialMedico.belongsTo(Medico, { foreignKey: 'medicoId', as: 'medico' });

// Relaciones Medico - Receta
Medico.hasMany(Receta, { foreignKey: 'medicoId', as: 'recetas' });
Receta.belongsTo(Medico, { foreignKey: 'medicoId', as: 'medico' });

module.exports = {
  sequelize,
  Paciente,
  Cita,
  HistorialMedico,
  DocumentoMedico,
  Receta,
  Medico
};
