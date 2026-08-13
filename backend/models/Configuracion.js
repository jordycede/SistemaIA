const mongoose = require('mongoose');

// Documento único (singleton) con la configuración global del sistema
const ConfiguracionSchema = new mongoose.Schema({
  apiKeyGeminiDefault: {
    type: String,
    default: null,
    trim: true
  },
  modeloGeminiDefault: {
    type: String,
    default: 'gemini-2.5-flash',
    enum: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Configuracion', ConfiguracionSchema);
