const mongoose = require('mongoose');

const UsuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  rol: {
    type: String,
    enum: ['admin', 'docente'],
    required: true
  },
  departamentoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Departamento'
  },
  asignaturas: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asignatura'
  }],
  apiKeyGemini: {
    type: String,
    default: null,
    trim: true
  },
  modeloGemini: {
    type: String,
    default: 'gemini-2.5-flash',
    enum: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro']
  },
  activo: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Usuario', UsuarioSchema);
