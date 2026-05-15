const express = require('express');
const router = express.Router();
const { DocumentoMedico, Paciente, HistorialMedico } = require('../models');
const { loginRequired } = require('../middleware/auth');
const { uploadDocumento } = require('../middleware/upload');
const { logManual } = require('../middleware/logger');
const path = require('path');
const fs = require('fs');

router.use(loginRequired);

// Subir documento para un paciente
router.post('/subir/:pacienteId', uploadDocumento.single('archivo'), async (req, res) => {
  try {
    const { pacienteId } = req.params;
    const { tipoDocumento, descripcion, historialId } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No se ha seleccionado ningún archivo' });
    }
    
    const documento = await DocumentoMedico.create({
      pacienteId,
      historialId: historialId || null,
      tipoDocumento,
      descripcion: descripcion || null,
      archivoRuta: '/uploads/documentos/' + req.file.filename,
      archivoNombre: req.file.originalname,
      archivoTipo: req.file.mimetype,
      archivoTamano: req.file.size
    });
    
    logManual(`Documento subido: ID ${documento.id} - Paciente ID ${pacienteId}`, 'INFO');
    res.redirect(req.headers.referer || `/pacientes/${pacienteId}`);
  } catch (error) {
    console.error('Error subiendo documento:', error);
    logManual(`Error subiendo documento: ${error.message}`, 'ERROR');
    res.status(500).json({ error: 'Error al subir el documento' });
  }
});

// Eliminar documento
router.post('/:id/eliminar', async (req, res) => {
  try {
    const documento = await DocumentoMedico.findByPk(req.params.id);
    
    if (!documento) {
      return res.status(404).json({ error: 'Documento no encontrado' });
    }
    
    // Eliminar archivo físico
    const archivoPath = path.join(__dirname, '..', documento.archivoRuta);
    if (fs.existsSync(archivoPath)) {
      fs.unlinkSync(archivoPath);
    }
    
    await documento.destroy();
    logManual(`Documento eliminado: ID ${req.params.id}`, 'INFO');
    res.redirect(req.headers.referer || '/pacientes');
  } catch (error) {
    console.error('Error eliminando documento:', error);
    logManual(`Error eliminando documento: ${error.message}`, 'ERROR');
    res.status(500).json({ error: 'Error al eliminar el documento' });
  }
});

// Descargar documento
router.get('/:id/descargar', async (req, res) => {
  try {
    const documento = await DocumentoMedico.findByPk(req.params.id);
    
    if (!documento) {
      return res.status(404).send('Documento no encontrado');
    }
    
    const archivoPath = path.join(__dirname, '..', documento.archivoRuta);
    
    if (!fs.existsSync(archivoPath)) {
      return res.status(404).send('Archivo no encontrado en el servidor');
    }
    
    res.download(archivoPath, documento.archivoNombre);
  } catch (error) {
    console.error('Error descargando documento:', error);
    res.status(500).send('Error al descargar el documento');
  }
});

// Ver documento (en navegador si es posible)
router.get('/:id/ver', async (req, res) => {
  try {
    const documento = await DocumentoMedico.findByPk(req.params.id);
    
    if (!documento) {
      return res.status(404).send('Documento no encontrado');
    }
    
    const archivoPath = path.join(__dirname, '..', documento.archivoRuta);
    
    if (!fs.existsSync(archivoPath)) {
      return res.status(404).send('Archivo no encontrado en el servidor');
    }
    
    res.sendFile(archivoPath);
  } catch (error) {
    console.error('Error viendo documento:', error);
    res.status(500).send('Error al mostrar el documento');
  }
});

module.exports = router;
