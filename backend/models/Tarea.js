const mongoose = require('mongoose');

const TareaSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: true,
    trim: true
  },
  textoOriginal: {
    type: String,
    required: true
  },
  objetivos: {
    type: String,
    default: ''
  },
  instrucciones: {
    type: String,
    default: ''
  },
  documentoFuente: {
    nombre: { type: String, default: null },
    archivoUrl: { type: String, default: null },
    mimetype: { type: String, default: null }
  },
  rubrica: {
    criterios: [{
      nombre: {
        type: String,
        required: true
      },
      porcentaje: {
        type: Number,
        required: true,
        min: 0,
        max: 100
      },
      descripcion: {
        type: String,
        required: true
      }
    }],
    total: {
      type: Number,
      default: 100
    }
  },
  docenteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  asignaturaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asignatura',
    required: true
  },
  activa: {
    type: Boolean,
    default: true
  },
  fechaLimite: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Tarea', TareaSchema);
