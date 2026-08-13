const Departamento = require('../models/Departamento');
const Asignatura = require('../models/Asignatura');
const Usuario = require('../models/Usuario');
const Estudiante = require('../models/Estudiante');
const Tarea = require('../models/Tarea');
const Configuracion = require('../models/Configuracion');

// ========== DASHBOARD ==========
exports.getDashboardStats = async (req, res) => {
  try {
    const totalDepartamentos = await Departamento.countDocuments();
    const totalAsignaturas = await Asignatura.countDocuments();
    const totalDocentes = await Usuario.countDocuments({ rol: 'docente' });
    const totalEstudiantes = await Estudiante.countDocuments();
    const totalTareas = await Tarea.countDocuments();

    res.json({
      totalDepartamentos,
      totalAsignaturas,
      totalDocentes,
      totalEstudiantes,
      totalTareas
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== DEPARTAMENTOS ==========
exports.crearDepartamento = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    const departamento = new Departamento({ nombre, descripcion });
    await departamento.save();

    res.status(201).json({
      mensaje: '✅ Departamento creado correctamente',
      departamento
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDepartamentos = async (req, res) => {
  try {
    const departamentos = await Departamento.find().sort({ nombre: 1 });
    res.json(departamentos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateDepartamento = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    const departamento = await Departamento.findByIdAndUpdate(
      id,
      { nombre, descripcion },
      { new: true }
    );

    if (!departamento) {
      return res.status(404).json({ error: 'Departamento no encontrado' });
    }

    res.json({
      mensaje: '✅ Departamento actualizado correctamente',
      departamento
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteDepartamento = async (req, res) => {
  try {
    const { id } = req.params;

    const departamento = await Departamento.findByIdAndDelete(id);

    if (!departamento) {
      return res.status(404).json({ error: 'Departamento no encontrado' });
    }

    res.json({ mensaje: '✅ Departamento eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== ASIGNATURAS ==========
exports.crearAsignatura = async (req, res) => {
  try {
    const { nombre, descripcion, departamentoId } = req.body;

    const asignatura = new Asignatura({ nombre, descripcion, departamentoId });
    await asignatura.save();

    res.status(201).json({
      mensaje: '✅ Asignatura creada correctamente',
      asignatura
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAsignaturas = async (req, res) => {
  try {
    const asignaturas = await Asignatura.find()
      .populate('departamentoId', 'nombre')
      .sort({ nombre: 1 });
    res.json(asignaturas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateAsignatura = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, departamentoId } = req.body;

    const asignatura = await Asignatura.findByIdAndUpdate(
      id,
      { nombre, descripcion, departamentoId },
      { new: true }
    );

    if (!asignatura) {
      return res.status(404).json({ error: 'Asignatura no encontrada' });
    }

    res.json({
      mensaje: '✅ Asignatura actualizada correctamente',
      asignatura
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteAsignatura = async (req, res) => {
  try {
    const { id } = req.params;

    const asignatura = await Asignatura.findByIdAndDelete(id);

    if (!asignatura) {
      return res.status(404).json({ error: 'Asignatura no encontrada' });
    }

    res.json({ mensaje: '✅ Asignatura eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== DOCENTES ==========
// NUEVO: ahora acepta apiKeyGemini y modeloGemini para que el admin pueda
// asignarle una clave a un docente directamente (criterio 7)
exports.registrarDocente = async (req, res) => {
  try {
    const { nombre, email, password, departamentoId, asignaturas, apiKeyGemini, modeloGemini } = req.body;

    const existe = await Usuario.findOne({ email });
    if (existe) {
      return res.status(400).json({ error: '❌ El email ya está registrado' });
    }

    const docente = new Usuario({
      nombre,
      email,
      password,
      rol: 'docente',
      departamentoId,
      asignaturas: asignaturas || [],
      apiKeyGemini: apiKeyGemini && apiKeyGemini.trim() !== '' ? apiKeyGemini.trim() : null,
      modeloGemini: modeloGemini || 'gemini-2.5-flash'
    });

    await docente.save();

    res.status(201).json({
      mensaje: '✅ Docente registrado correctamente',
      docente
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDocentes = async (req, res) => {
  try {
    const docentes = await Usuario.find({ rol: 'docente' })
      .populate('departamentoId', 'nombre')
      .populate('asignaturas', 'nombre')
      .sort({ nombre: 1 });
    res.json(docentes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// NUEVO: ahora acepta apiKeyGemini y modeloGemini en la edición
exports.updateDocente = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, departamentoId, asignaturas, apiKeyGemini, modeloGemini } = req.body;

    const updateData = {
      nombre,
      email,
      departamentoId,
      asignaturas
    };

    if (password) {
      updateData.password = password;
    }

    // Solo se toca la API Key si el admin explícitamente mandó el campo
    // (evita borrarla accidentalmente si el formulario no la incluye)
    if (apiKeyGemini !== undefined) {
      updateData.apiKeyGemini = apiKeyGemini && apiKeyGemini.trim() !== '' ? apiKeyGemini.trim() : null;
    }

    if (modeloGemini) {
      updateData.modeloGemini = modeloGemini;
    }

    const docente = await Usuario.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!docente) {
      return res.status(404).json({ error: 'Docente no encontrado' });
    }

    res.json({
      mensaje: '✅ Docente actualizado correctamente',
      docente
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteDocente = async (req, res) => {
  try {
    const { id } = req.params;

    const docente = await Usuario.findByIdAndDelete(id);

    if (!docente) {
      return res.status(404).json({ error: 'Docente no encontrado' });
    }

    res.json({ mensaje: '✅ Docente eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== NUEVO: CONFIGURACIÓN DEL SISTEMA (API KEY por defecto) - CRITERIO 7 ==========

// Obtiene (o crea si no existe) el documento único de configuración
const obtenerOCrearConfiguracion = async () => {
  let config = await Configuracion.findOne();
  if (!config) {
    config = new Configuracion({});
    await config.save();
  }
  return config;
};

exports.getConfiguracionSistema = async (req, res) => {
  try {
    const config = await obtenerOCrearConfiguracion();

    res.json({
      tieneApiKey: !!config.apiKeyGeminiDefault,
      modeloGeminiDefault: config.modeloGeminiDefault,
      apiKeyPreview: config.apiKeyGeminiDefault
        ? config.apiKeyGeminiDefault.substring(0, 8) + '...'
        : null
    });
  } catch (error) {
    console.error('Error al obtener configuración del sistema:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.guardarConfiguracionSistema = async (req, res) => {
  try {
    const { apiKeyGeminiDefault, modeloGeminiDefault } = req.body;

    const config = await obtenerOCrearConfiguracion();

    if (apiKeyGeminiDefault !== undefined) {
      config.apiKeyGeminiDefault = apiKeyGeminiDefault && apiKeyGeminiDefault.trim() !== ''
        ? apiKeyGeminiDefault.trim()
        : null;
    }

    if (modeloGeminiDefault) {
      const modelosPermitidos = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'];
      if (!modelosPermitidos.includes(modeloGeminiDefault)) {
        return res.status(400).json({ error: 'Modelo no válido. Opciones: ' + modelosPermitidos.join(', ') });
      }
      config.modeloGeminiDefault = modeloGeminiDefault;
    }

    await config.save();

    res.json({
      success: true,
      mensaje: '✅ Configuración del sistema guardada correctamente',
      tieneApiKey: !!config.apiKeyGeminiDefault,
      modeloGeminiDefault: config.modeloGeminiDefault
    });
  } catch (error) {
    console.error('Error al guardar configuración del sistema:', error);
    res.status(500).json({ error: error.message });
  }
};
