const mongoose = require('mongoose');

const EntregaSchema = new mongoose.Schema({
  tareaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tarea',
    required: true
  },
  estudianteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Estudiante',
    required: true
  },
  resumen: {
    type: String,
    required: true
  },
  nombreArchivo: {
    type: String,
    default: ''
  },
  archivoUrl: {
    type: String,
    default: ''
  },
  nota: {
    type: Number,
    min: 0,
    max: 10,
    default: null
  },
  fortalezas: {
    type: [String],
    default: []
  },
  mejoras: {
    type: [String],
    default: []
  },
  recomendacion: {
    type: String,
    default: ''
  },
  detalleCriterios: [{
    criterio: String,
    puntuacion: Number,
    maximo: Number,
    comentario: {
      type: String,
      default: ''
    }
  }],
  fechaEntrega: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Entrega', EntregaSchema);
