const fs = require('fs');
const Tarea = require('../models/Tarea');
const Entrega = require('../models/Entrega');
const Estudiante = require('../models/Estudiante');
const Usuario = require('../models/Usuario');
const geminiService = require('../services/geminiService');
const fileService = require('../services/fileService');

// ========== TAREAS ==========
exports.getTareas = async (req, res) => {
  try {
    const { estudianteId } = req.query;

    const estudiante = await Estudiante.findById(estudianteId);
    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const tareas = await Tarea.find({
      asignaturaId: estudiante.asignaturaId,
      activa: true
    }).populate('asignaturaId', 'nombre');

    res.json(tareas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTareaDetalle = async (req, res) => {
  try {
    const { id } = req.params;
    const tarea = await Tarea.findById(id)
      .populate('asignaturaId', 'nombre')
      .populate('docenteId', 'nombre');

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json(tarea);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== ENTREGAS ==========
exports.entregarResumen = async (req, res) => {
  try {
    const { tareaId, estudianteId, resumen } = req.body;

    if (!resumen || resumen.trim().length === 0) {
      return res.status(400).json({ error: '⚠️ Escribe un resumen antes de entregar' });
    }

    if (resumen.trim().length < 50) {
      return res.status(400).json({ error: '⚠️ El resumen debe tener al menos 50 caracteres' });
    }

    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    if (!tarea.activa) {
      return res.status(400).json({ error: '⚠️ Esta tarea no está activa' });
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaLimite = new Date(tarea.fechaLimite);
    fechaLimite.setHours(0, 0, 0, 0);
    if (fechaLimite < hoy) {
      return res.status(400).json({ error: '⚠️ La fecha límite de entrega ha pasado' });
    }

    const existe = await Entrega.findOne({ tareaId, estudianteId });
    if (existe && existe.nota !== null) {
      return res.status(400).json({ error: '⚠️ Ya has entregado esta tarea y ya fue calificada' });
    }

    const entrega = await Entrega.findOneAndUpdate(
      { tareaId, estudianteId },
      {
        resumen,
        nombreArchivo: '',
        archivoUrl: '',
        nota: null,
        fortalezas: [],
        mejoras: [],
        recomendacion: '',
        detalleCriterios: [],
        fechaEntrega: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      mensaje: '✅ Resumen entregado correctamente. Tu docente lo calificará pronto.',
      entrega
    });
  } catch (error) {
    console.error('Error en entregarResumen:', error);
    res.status(500).json({ error: error.message });
  }
};

// ========== ENTREGAR CON ARCHIVO ==========
exports.entregarConArchivo = async (req, res) => {
  try {
    const { tareaId, estudianteId } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: '⚠️ No se subió ningún archivo' });
    }

    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    if (!tarea.activa) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '⚠️ Esta tarea no está activa' });
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaLimite = new Date(tarea.fechaLimite);
    fechaLimite.setHours(0, 0, 0, 0);
    if (fechaLimite < hoy) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '⚠️ La fecha límite de entrega ha pasado' });
    }

    const existe = await Entrega.findOne({ tareaId, estudianteId });
    if (existe && existe.nota !== null) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '⚠️ Ya has entregado esta tarea y fue calificada' });
    }

    // ========== NUEVO: leer el buffer desde disco (ya no viene en memoria) ==========
    const fileBuffer = fs.readFileSync(req.file.path);
    const textoExtraido = await fileService.extractTextFromFile(fileBuffer, req.file.mimetype);

    if (!textoExtraido || textoExtraido.trim().length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '⚠️ No se pudo extraer texto del archivo. Asegúrate de que contenga texto.' });
    }

    if (textoExtraido.trim().length < 50) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: `⚠️ El texto extraído tiene solo ${textoExtraido.trim().length} caracteres. Mínimo 50.` });
    }

    // ========== NUEVO: si ya existía una entrega previa con archivo, borrar el archivo viejo ==========
    if (existe && existe.archivoUrl) {
      const rutaVieja = '.' + existe.archivoUrl;
      if (fs.existsSync(rutaVieja)) {
        fs.unlinkSync(rutaVieja);
      }
    }

    const entrega = await Entrega.findOneAndUpdate(
      { tareaId, estudianteId },
      {
        resumen: textoExtraido,
        nombreArchivo: req.file.originalname,
        archivoUrl: `/uploads/entregas/${req.file.filename}`,   // 👈 NUEVO: ruta pública del archivo
        nota: null,
        fortalezas: [],
        mejoras: [],
        recomendacion: '',
        detalleCriterios: [],
        fechaEntrega: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      mensaje: '✅ Archivo entregado correctamente. Tu docente lo calificará pronto.',
      entrega
    });

  } catch (error) {
    console.error('Error en entregarConArchivo:', error);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message || 'Error al procesar el archivo' });
  }
};

// ========== ELIMINAR ENTREGA ==========
exports.eliminarEntrega = async (req, res) => {
  try {
    const { id } = req.params;
    const { estudianteId } = req.query;

    const entrega = await Entrega.findById(id);

    if (!entrega) {
      return res.status(404).json({ error: 'Entrega no encontrada' });
    }

    if (estudianteId && entrega.estudianteId.toString() !== estudianteId) {
      return res.status(403).json({ error: '⛔ No tienes permiso para eliminar esta entrega' });
    }

    if (entrega.nota !== null && entrega.nota !== undefined) {
      return res.status(400).json({ error: '⚠️ No puedes eliminar una entrega que ya fue calificada' });
    }

    // ========== NUEVO: eliminar también el archivo físico si existe ==========
    if (entrega.archivoUrl) {
      const ruta = '.' + entrega.archivoUrl;
      if (fs.existsSync(ruta)) {
        fs.unlinkSync(ruta);
      }
    }

    await Entrega.findByIdAndDelete(id);

    res.json({ mensaje: '✅ Entrega eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar entrega:', error);
    res.status(500).json({ error: error.message });
  }
};

// ========== RESULTADOS ==========
exports.getResultados = async (req, res) => {
  try {
    const { estudianteId } = req.query;
    const entregas = await Entrega.find({ estudianteId })
      .populate('tareaId', 'titulo')
      .sort({ fechaEntrega: -1 });

    res.json(entregas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getHistorial = async (req, res) => {
  try {
    const { estudianteId } = req.query;
    const entregas = await Entrega.find({
      estudianteId,
      nota: { $ne: null }
    })
    .populate('tareaId', 'titulo')
    .sort({ fechaEntrega: -1 });

    const promedio = entregas.length > 0
      ? entregas.reduce((acc, e) => acc + e.nota, 0) / entregas.length
      : 0;

    res.json({
      entregas,
      promedio: Math.round(promedio * 10) / 10,
      total: entregas.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== PERFIL ==========
exports.getPerfil = async (req, res) => {
  try {
    const { estudianteId } = req.query;
    const estudiante = await Estudiante.findById(estudianteId)
      .populate('asignaturaId', 'nombre')
      .populate('docenteId', 'nombre');

    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
