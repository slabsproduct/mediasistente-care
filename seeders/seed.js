const { sequelize, Medico, Paciente, Cita, HistorialMedico } = require('./models');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando seed de la base de datos...');
    
    // Sincronizar modelos
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos sincronizados');
    
    // Verificar si ya existe el admin
    const adminExistente = await Medico.findOne({ where: { email: 'admin@media.ve' } });
    
    if (!adminExistente) {
      // Crear usuario administrador
      const admin = await Medico.create({
        email: 'admin@media.ve',
        password: 'admin123',
        nombre: 'Administrador',
        apellido: 'Principal',
        rol: 'admin',
        activo: true
      });
      console.log(`✅ Admin creado: ${admin.email}`);
    } else {
      console.log('ℹ️ El admin ya existe');
    }
    
    // Crear médico de prueba
    const medicoExistente = await Medico.findOne({ where: { email: 'medico@media.ve' } });
    
    if (!medicoExistente) {
      const medico = await Medico.create({
        email: 'medico@media.ve',
        password: 'medico123',
        nombre: 'Juan',
        apellido: 'Pérez',
        rol: 'viewer',
        activo: true
      });
      console.log(`✅ Médico creado: ${medico.email}`);
    }
    
    // Crear pacientes de prueba
    const pacientesData = [
      {
        cedula: 'V-12345678',
        nombre: 'María',
        apellido: 'González',
        fechaNacimiento: '1980-05-15',
        sexo: 'F',
        telefono: '0412-1234567',
        email: 'maria.gonzalez@email.com',
        direccion: 'Av. Principal, Caracas',
        antecedentes: 'Hipertensión arterial diagnosticada en 2018',
        alergias: 'Penicilina',
        medicamentosActuales: 'Losartán 50mg diario',
        comentarios: 'Paciente cooperativa, acude regularmente a controles'
      },
      {
        cedula: 'V-87654321',
        nombre: 'Carlos',
        apellido: 'Rodríguez',
        fechaNacimiento: '1975-08-22',
        sexo: 'M',
        telefono: '0414-7654321',
        email: 'carlos.rodriguez@email.com',
        direccion: 'Calle 5, Maracaibo',
        antecedentes: 'Diabetes tipo 2, Migraña crónica',
        alergias: 'No conocidas',
        medicamentosActuales: 'Metformina 850mg BID, Sumatriptán 50mg SOS',
        comentarios: 'Requiere seguimiento mensual por migrañas frecuentes'
      },
      {
        cedula: 'E-12345678',
        nombre: 'Ana',
        apellido: 'Martínez',
        fechaNacimiento: '1990-03-10',
        sexo: 'F',
        telefono: '0416-9876543',
        direccion: 'Urb. Las Mercedes, Valencia',
        antecedentes: 'Sin antecedentes patológicos conocidos',
        alergias: 'Ninguna',
        medicamentosActuales: 'Ninguno',
        comentarios: 'Primera consulta por cefalea tensional'
      }
    ];
    
    for (const pacienteData of pacientesData) {
      const existente = await Paciente.findOne({ where: { cedula: pacienteData.cedula } });
      if (!existente) {
        await Paciente.create(pacienteData);
        console.log(`✅ Paciente creado: ${pacienteData.cedula} - ${pacienteData.nombre} ${pacienteData.apellido}`);
      }
    }
    
    // Crear citas de prueba
    const medico = await Medico.findOne({ where: { email: 'medico@media.ve' } });
    const maria = await Paciente.findOne({ where: { cedula: 'V-12345678' } });
    const carlos = await Paciente.findOne({ where: { cedula: 'V-87654321' } });
    
    if (medico && maria && carlos) {
      const citasData = [
        {
          pacienteId: maria.id,
          medicoId: medico.id,
          fecha: new Date(Date.now() + 86400000), // Mañana
          motivo: 'Seguimiento',
          estado: 'pendiente',
          notas: 'Control rutinario de hipertensión'
        },
        {
          pacienteId: carlos.id,
          medicoId: medico.id,
          fecha: new Date(Date.now() + 172800000), // En 2 días
          motivo: 'Cefalea/Migraña',
          estado: 'pendiente',
          notas: 'Evaluar ajuste de medicación para migrañas'
        }
      ];
      
      for (const citaData of citasData) {
        await Cita.create(citaData);
        console.log(`✅ Cita creada para paciente ID ${citaData.pacienteId}`);
      }
    }
    
    console.log('\n🎉 Seed completado exitosamente!');
    console.log('\n📋 Credenciales de acceso:');
    console.log('   Admin: admin@media.ve / admin123');
    console.log('   Médico: medico@media.ve / medico123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exit(1);
  }
};

seedDatabase();
