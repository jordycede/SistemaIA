const mongoose = require('mongoose');

const AsignaturaSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String,
    required: true,
    trim: true
  },
  departamentoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Departamento',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Asignatura', AsignaturaSchema);
