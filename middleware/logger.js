const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '..', 'logs');
const logFile = path.join(logDir, 'log.txt');

// Asegurar que el directorio de logs exista
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('user-agent') || '';
  
  const logEntry = `[${timestamp}] ${method} ${url} - IP: ${ip} - UA: ${userAgent}\n`;
  
  // Escribir en el archivo de log
  fs.appendFile(logFile, logEntry, (err) => {
    if (err) {
      console.error('Error escribiendo en el log:', err);
    }
  });
  
  next();
};

// Función para logging manual desde otros módulos
const logManual = (message, level = 'INFO') => {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [${level}] ${message}\n`;
  
  fs.appendFile(logFile, logEntry, (err) => {
    if (err) {
      console.error('Error escribiendo en el log:', err);
    }
  });
};

module.exports = { logger, logManual };
