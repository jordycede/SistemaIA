const Estudiante = require('../models/Estudiante');
const Tarea = require('../models/Tarea');
const Entrega = require('../models/Entrega');
const Asignatura = require('../models/Asignatura');
const Usuario = require('../models/Usuario');
const geminiService = require('../services/geminiService');
const fileService = require('../services/fileService');
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const XLSX = require('xlsx');
const Configuracion = require('../models/Configuracion');

// ========== ESTUDIANTES ==========
exports.getEstudiantes = async (req, res) => {
  try {
    const estudiantes = await Estudiante.find()
      .populate('asignaturaId', 'nombre')
      .populate('docenteId', 'nombre');
    res.json(estudiantes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.agregarEstudiante = async (req, res) => {
  try {
    const { nombre, email, password, asignaturaId, docenteId } = req.body;

    const existe = await Estudiante.findOne({ email });
    if (existe) {
      return res.status(400).json({ error: '❌ El email ya está registrado' });
    }

    const estudiante = new Estudiante({
      nombre,
      email,
      password,
      asignaturaId,
      docenteId
    });

    await estudiante.save();
    res.status(201).json({
      mensaje: '✅ Estudiante agregado correctamente',
      estudiante
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.importarEstudiantes = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '⚠️ No se subió ningún archivo' });
    }

    const filePath = req.file.path;
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const lines = fileContent.split('\n').filter(line => line.trim());

    let importados = 0;
    const errores = [];

    for (let i = 1; i < lines.length; i++) {
      const [nombre, email, password, asignaturaId] = lines[i].split(',').map(s => s.trim());

      if (!nombre || !email || !password) {
        errores.push(`Línea ${i + 1}: Datos incompletos`);
        continue;
      }

      try {
        const existe = await Estudiante.findOne({ email });
        if (!existe) {
          const estudiante = new Estudiante({
            nombre,
            email,
            password,
            asignaturaId: asignaturaId || null,
            docenteId: req.body.docenteId
          });
          await estudiante.save();
          importados++;
        }
      } catch (error) {
        errores.push(`Línea ${i + 1}: ${error.message}`);
      }
    }

    fs.unlinkSync(filePath);

    res.json({
      mensaje: `✅ ${importados} estudiantes importados correctamente`,
      errores: errores.length > 0 ? errores : null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateEstudiante = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, asignaturaId } = req.body;

    const updateData = { nombre, email, asignaturaId };
    if (password) updateData.password = password;

    const estudiante = await Estudiante.findByIdAndUpdate(id, updateData, { new: true });

    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.json({
      mensaje: '✅ Estudiante actualizado correctamente',
      estudiante
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteEstudiante = async (req, res) => {
  try {
    const { id } = req.params;
    const estudiante = await Estudiante.findByIdAndDelete(id);

    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.json({ mensaje: '✅ Estudiante eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== TAREAS ==========
exports.getTareas = async (req, res) => {
  try {
    const tareas = await Tarea.find()
      .populate('asignaturaId', 'nombre')
      .populate('docenteId', 'nombre')
      .sort({ createdAt: -1 });
    res.json(tareas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.crearTarea = async (req, res) => {
  try {
    const { titulo, textoOriginal, objetivos, instrucciones, asignaturaId, docenteId, fechaLimite } = req.body;

    let rubrica = req.body.rubrica;
    if (typeof rubrica === 'string') {
      rubrica = JSON.parse(rubrica);
    }

    // Validar que los porcentajes de los criterios sumen 100%
    const sumaPorcentajes = (rubrica?.criterios || []).reduce((acc, c) => acc + (Number(c.porcentaje) || 0), 0);
    if (sumaPorcentajes !== 100) {
      return res.status(400).json({ error: `⚠️ Los porcentajes de los criterios deben sumar 100%. Actualmente suman ${sumaPorcentajes}%` });
    }

    const tareaData = {
      titulo,
      textoOriginal,
      objetivos: objetivos || '',
      instrucciones: instrucciones || '',
      rubrica,
      asignaturaId,
      docenteId,
      fechaLimite,
      activa: true
    };

    if (req.file) {
      tareaData.documentoFuente = {
        nombre: req.file.originalname,
        archivoUrl: `/uploads/tareas/${req.file.filename}`,
        mimetype: req.file.mimetype
      };
    }

    const tarea = new Tarea(tareaData);

    await tarea.save();
    res.status(201).json({
      mensaje: '✅ Tarea creada correctamente',
      tarea
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateTarea = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, textoOriginal, objetivos, instrucciones, asignaturaId, fechaLimite } = req.body;

    let rubrica = req.body.rubrica;
    if (typeof rubrica === 'string') {
      rubrica = JSON.parse(rubrica);
    }

    if (rubrica) {
      const sumaPorcentajes = (rubrica.criterios || []).reduce((acc, c) => acc + (Number(c.porcentaje) || 0), 0);
      if (sumaPorcentajes !== 100) {
        return res.status(400).json({ error: `⚠️ Los porcentajes de los criterios deben sumar 100%. Actualmente suman ${sumaPorcentajes}%` });
      }
    }

    let activa = req.body.activa;
    if (typeof activa === 'string') {
      activa = activa === 'true';
    }

    const updateData = {
      titulo,
      textoOriginal,
      objetivos,
      instrucciones,
      rubrica,
      asignaturaId,
      fechaLimite,
      activa
    };

    if (req.file) {
      updateData.documentoFuente = {
        nombre: req.file.originalname,
        archivoUrl: `/uploads/tareas/${req.file.filename}`,
        mimetype: req.file.mimetype
      };
    }

    const tarea = await Tarea.findByIdAndUpdate(id, updateData, { new: true });

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json({
      mensaje: '✅ Tarea actualizada correctamente',
      tarea
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteTarea = async (req, res) => {
  try {
    const { id } = req.params;
    const tarea = await Tarea.findByIdAndDelete(id);

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json({ mensaje: '✅ Tarea eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== CALIFICACIONES ==========
exports.getEntregasByTarea = async (req, res) => {
  try {
    const { tareaId } = req.params;
    const entregas = await Entrega.find({ tareaId })
      .populate('estudianteId', 'nombre email')
      .populate('tareaId', 'titulo');
    res.json(entregas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.calificarIndividual = async (req, res) => {
  try {
    const { tareaId, estudianteId, resumen } = req.body;

    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const usuario = await Usuario.findById(tarea.docenteId);
    const apiKey = usuario?.apiKeyGemini || null;
    const modelo = usuario?.modeloGemini || 'gemini-2.5-flash';

    const evaluacion = await geminiService.evaluarResumen(
      tarea.textoOriginal,
      resumen,
      tarea.rubrica,
      apiKey,
      modelo
    );

    const entrega = await Entrega.findOneAndUpdate(
      { tareaId, estudianteId },
      {
        resumen,
        nota: evaluacion.nota,
        fortalezas: evaluacion.fortalezas,
        mejoras: evaluacion.mejoras,
        recomendacion: evaluacion.recomendacion,
        detalleCriterios: evaluacion.detalleCriterios,
        fechaEntrega: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      mensaje: '✅ Evaluación completada',
      evaluacion,
      entrega
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.calificarMasiva = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '⚠️ No se subió ningún archivo ZIP' });
    }

    const { tareaId } = req.body;
    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const usuario = await Usuario.findById(tarea.docenteId);
    let apiKey = usuario?.apiKeyGemini || null;
    let modelo = usuario?.modeloGemini || null;

    if (!apiKey) {
      const config = await Configuracion.findOne();
      apiKey = config?.apiKeyGeminiDefault || null;
      if (!modelo) modelo = config?.modeloGeminiDefault || null;
    }
    modelo = modelo || 'gemini-2.5-flash';

    const zip = new AdmZip(req.file.path);
    const extensionesSoportadas = ['.txt', '.pdf', '.doc', '.docx'];
    const zipEntries = zip.getEntries().filter(entry => {
      if (entry.isDirectory) return false;
      const ext = path.extname(entry.entryName).toLowerCase();
      return extensionesSoportadas.includes(ext);
    });

    const resultados = [];

    if (zipEntries.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '⚠️ El ZIP no contiene archivos TXT, PDF o Word válidos' });
    }

    const estudiantesAsignatura = await Estudiante.find({ asignaturaId: tarea.asignaturaId });

    if (estudiantesAsignatura.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '⚠️ No hay estudiantes registrados en esta asignatura' });
    }

    // ========== PASO 1: extraer el TEXTO de cada archivo primero ==========
    // (antes se identificaba solo por nombre de archivo; ahora necesitamos el
    // contenido para poder identificar al estudiante por lo que dice el documento)
    const documentos = []; // { index, archivo, contenido, errorExtraccion }
    for (let i = 0; i < zipEntries.length; i++) {
      const entry = zipEntries[i];
      const nombreArchivo = entry.entryName;
      try {
        const buffer = entry.getData();
        const contenido = await fileService.extractTextFromBufferByFilename(buffer, nombreArchivo);
        if (!contenido || !contenido.trim()) {
          documentos.push({ index: i, archivo: nombreArchivo, contenido: '', errorExtraccion: 'El archivo está vacío o no se pudo leer su contenido' });
        } else {
          documentos.push({ index: i, archivo: nombreArchivo, contenido, errorExtraccion: null });
        }
      } catch (error) {
        documentos.push({ index: i, archivo: nombreArchivo, contenido: '', errorExtraccion: 'No se pudo extraer el texto del archivo: ' + error.message });
      }
    }

    // ========== PASO 2: identificar estudiante por CONTENIDO (solo los que sí tienen texto) ==========
    const documentosConTexto = documentos.filter(d => !d.errorExtraccion);
    let identificaciones = [];
    if (documentosConTexto.length > 0) {
      try {
        identificaciones = await geminiService.identificarEstudiantes(
          documentosConTexto,
          estudiantesAsignatura,
          apiKey,
          modelo
        );
      } catch (error) {
        fs.unlinkSync(req.file.path);
        return res.status(500).json({
          error: '❌ No se pudo identificar a los estudiantes con el LLM: ' + error.message
        });
      }
    }
    const mapaIdentificacion = new Map(identificaciones.map(id => [id.index, id]));

    // ========== PASO 3: calificar cada documento identificado ==========
    for (const doc of documentos) {
      const { index, archivo: nombreArchivo, contenido, errorExtraccion } = doc;

      if (errorExtraccion) {
        resultados.push({ archivo: nombreArchivo, error: errorExtraccion });
        continue;
      }

      const identificacion = mapaIdentificacion.get(index);

      if (!identificacion || !identificacion.estudianteId || identificacion.confianza === 'baja') {
        resultados.push({
          archivo: nombreArchivo,
          error: 'No se pudo identificar al estudiante dentro del contenido del documento con confianza suficiente'
        });
        continue;
      }

      const estudiante = estudiantesAsignatura.find(
        e => e._id.toString() === identificacion.estudianteId
      );

      if (!estudiante) {
        resultados.push({
          archivo: nombreArchivo,
          error: 'El LLM devolvió un estudianteId que no existe en la asignatura'
        });
        continue;
      }

      const evaluacion = await geminiService.evaluarResumen(
        tarea.textoOriginal,
        contenido,
        tarea.rubrica,
        apiKey,
        modelo
      );

      await Entrega.findOneAndUpdate(
        { tareaId, estudianteId: estudiante._id },
        {
          resumen: contenido,
          nombreArchivo: nombreArchivo,
          nota: evaluacion.nota,
          fortalezas: evaluacion.fortalezas,
          mejoras: evaluacion.mejoras,
          recomendacion: evaluacion.recomendacion,
          detalleCriterios: evaluacion.detalleCriterios,
          fechaEntrega: new Date()
        },
        { upsert: true, new: true }
      );

      resultados.push({
        archivo: nombreArchivo,
        nombreArchivo: nombreArchivo,
        estudianteId: estudiante._id,
        estudianteNombre: estudiante.nombre,
        confianza: identificacion.confianza,
        nota: evaluacion.nota,
        fortalezas: evaluacion.fortalezas,
        mejoras: evaluacion.mejoras,
        recomendacion: evaluacion.recomendacion
      });
    }

    fs.unlinkSync(req.file.path);

    res.json({
      mensaje: `✅ ${resultados.length} archivos procesados`,
      resultados
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



// ========== NUEVO: DESCARGAR TODAS LAS ENTREGAS DE UNA TAREA EN UN ZIP ==========
// Junta en un solo ZIP los archivos originales (PDF/Word) de las entregas AÚN NO
// calificadas de una tarea, para que el docente pueda arrastrar ese ZIP directo
// al formulario de "Calificación Masiva".
exports.descargarEntregasZip = async (req, res) => {
  try {
    const { tareaId } = req.params;

    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const entregas = await Entrega.find({
      tareaId,
      archivoUrl: { $ne: '' },
      nota: null
    });

    if (entregas.length === 0) {
      return res.status(400).json({ error: '⚠️ No hay entregas con archivo pendientes de calificar para esta tarea' });
    }

    const zip = new AdmZip();
    let archivosAgregados = 0;

    for (const entrega of entregas) {
      const rutaArchivo = '.' + entrega.archivoUrl; // ej: ./uploads/entregas/entrega_....pdf
      if (fs.existsSync(rutaArchivo)) {
        const nombreEnZip = entrega.nombreArchivo || path.basename(rutaArchivo);
        zip.addLocalFile(rutaArchivo, '', nombreEnZip);
        archivosAgregados++;
      }
    }

    if (archivosAgregados === 0) {
      return res.status(400).json({ error: '⚠️ No se encontraron los archivos físicos de las entregas' });
    }

    const buffer = zip.toBuffer();

    const tituloSanitizado = tarea.titulo
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ñ/gi, 'n')
      .replace(/[^a-zA-Z0-9\s_-]/g, '')
      .trim()
      .replace(/\s+/g, '_');

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="entregas_${tituloSanitizado}.zip"`);
    res.send(buffer);

  } catch (error) {
    console.error('Error generando ZIP de entregas:', error);
    res.status(500).json({ error: error.message });
  }
};

// ========== REPORTES ==========
exports.descargarReporte = async (req, res) => {
  try {
    const { tareaId } = req.params;
    const entregas = await Entrega.find({ tareaId })
      .populate('estudianteId', 'nombre email')
      .populate('tareaId', 'titulo');

    const data = entregas.map((e, i) => ({
      '#': i + 1,
      'Estudiante': e.estudianteId?.nombre || 'N/A',
      'Email': e.estudianteId?.email || 'N/A',
      'Nota': e.nota || 'Sin calificar',
      'Fortalezas': e.fortalezas?.join(' | ') || '',
      'Mejoras': e.mejoras?.join(' | ') || '',
      'Recomendación': e.recomendacion || '',
      'Fecha Entrega': e.fechaEntrega ? new Date(e.fechaEntrega).toLocaleDateString() : 'N/A'
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Calificaciones');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte_calificaciones.xlsx"');
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.exportarNotasExcel = async (req, res) => {
  try {
    const { tareaId } = req.params;

    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const entregas = await Entrega.find({ tareaId })
      .populate('estudianteId', 'nombre email');

    const data = entregas.map((e, i) => ({
      '#': i + 1,
      'Estudiante': e.estudianteId?.nombre || 'N/A',
      'Email': e.estudianteId?.email || 'N/A',
      'Nota': e.nota !== null && e.nota !== undefined ? e.nota : 'Sin calificar',
      'Fortalezas': e.fortalezas?.join(' | ') || '',
      'Áreas de mejora': e.mejoras?.join(' | ') || '',
      'Recomendación': e.recomendacion || ''
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);

    ws['!cols'] = [
      { wch: 5 },
      { wch: 25 },
      { wch: 30 },
      { wch: 10 },
      { wch: 40 },
      { wch: 40 },
      { wch: 40 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Notas');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const tituloSanitizado = tarea.titulo
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ñ/gi, 'n')
      .replace(/[^a-zA-Z0-9\s_-]/g, '')
      .trim()
      .replace(/\s+/g, '_');

    const nombreArchivo = `notas_${tituloSanitizado}_${new Date().toISOString().split('T')[0]}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.send(buffer);

  } catch (error) {
    console.error('Error exportando notas:', error);
    res.status(500).json({ error: error.message });
  }
};

// ========== INFORME INDIVIDUAL POR ESTUDIANTE ==========
exports.descargarInformeIndividual = async (req, res) => {
  try {
    const { tareaId, estudianteId } = req.params;

    const tarea = await Tarea.findById(tareaId);
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const entrega = await Entrega.findOne({ tareaId, estudianteId })
      .populate('estudianteId', 'nombre email');

    if (!entrega) {
      return res.status(404).json({ error: 'No se encontró una entrega de este estudiante para esta tarea' });
    }

    const wb = XLSX.utils.book_new();

    const resumenData = [
      { Campo: 'Estudiante', Valor: entrega.estudianteId?.nombre || 'N/A' },
      { Campo: 'Email', Valor: entrega.estudianteId?.email || 'N/A' },
      { Campo: 'Tarea', Valor: tarea.titulo },
      { Campo: 'Archivo entregado', Valor: entrega.nombreArchivo || 'Manual' },
      { Campo: 'Nota', Valor: entrega.nota !== null && entrega.nota !== undefined ? entrega.nota : 'Sin calificar' },
      { Campo: 'Fecha de entrega', Valor: entrega.fechaEntrega ? new Date(entrega.fechaEntrega).toLocaleDateString() : 'N/A' },
      { Campo: 'Recomendación', Valor: entrega.recomendacion || '' }
    ];
    const wsResumen = XLSX.utils.json_to_sheet(resumenData, { skipHeader: true });
    wsResumen['!cols'] = [{ wch: 20 }, { wch: 60 }];
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    const maxFilas = Math.max(entrega.fortalezas?.length || 0, entrega.mejoras?.length || 0);
    const fortMejData = [];
    for (let i = 0; i < maxFilas; i++) {
      fortMejData.push({
        'Fortalezas': entrega.fortalezas?.[i] || '',
        'Áreas de mejora': entrega.mejoras?.[i] || ''
      });
    }
    const wsFortMej = XLSX.utils.json_to_sheet(fortMejData);
    wsFortMej['!cols'] = [{ wch: 50 }, { wch: 50 }];
    XLSX.utils.book_append_sheet(wb, wsFortMej, 'Fortalezas y Mejoras');

    const criteriosData = (entrega.detalleCriterios || []).map((c, i) => ({
      '#': i + 1,
      'Criterio': c.criterio,
      'Puntuación': c.puntuacion,
      'Máximo': c.maximo,
      'Comentario': c.comentario || ''
    }));
    const wsCriterios = XLSX.utils.json_to_sheet(criteriosData);
    wsCriterios['!cols'] = [{ wch: 5 }, { wch: 30 }, { wch: 12 }, { wch: 10 }, { wch: 50 }];
    XLSX.utils.book_append_sheet(wb, wsCriterios, 'Desglose Rúbrica');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const nombreEstudiante = (entrega.estudianteId?.nombre || 'estudiante')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ñ/gi, 'n')
      .replace(/[^a-zA-Z0-9\s_-]/g, '')
      .trim()
      .replace(/\s+/g, '_');

    const nombreArchivo = `informe_${nombreEstudiante}_${new Date().toISOString().split('T')[0]}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.send(buffer);

  } catch (error) {
    console.error('Error generando informe individual:', error);
    res.status(500).json({ error: error.message });
  }
};

// ========== ESTADÍSTICAS ==========
exports.getEstadisticasDocente = async (req, res) => {
  try {
    const { docenteId } = req.query;
    const totalEstudiantes = await Estudiante.countDocuments({ docenteId });
    const totalTareas = await Tarea.countDocuments({ docenteId });
    const tareasActivas = await Tarea.countDocuments({ docenteId, activa: true });
    const entregasPendientes = await Entrega.countDocuments({
      tareaId: { $in: await Tarea.find({ docenteId, activa: true }).distinct('_id') },
      nota: null
    });

    res.json({
      totalEstudiantes,
      totalTareas,
      tareasActivas,
      entregasPendientes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ========== CONFIGURACIÓN GEMINI ==========
exports.getConfiguracionGemini = async (req, res) => {
  try {
    const docenteId = req.user?.id || req.query.docenteId;

    if (!docenteId) {
      return res.status(400).json({ error: 'ID de docente requerido' });
    }

    const usuario = await Usuario.findById(docenteId).select('apiKeyGemini modeloGemini nombre email');

    if (!usuario) {
      return res.status(404).json({ error: 'Docente no encontrado' });
    }

    res.json({
      tieneApiKey: !!usuario.apiKeyGemini,
      modeloGemini: usuario.modeloGemini || 'gemini-2.5-flash',
      nombre: usuario.nombre,
      email: usuario.email,
      apiKeyPreview: usuario.apiKeyGemini ? usuario.apiKeyGemini.substring(0, 8) + '...' : null
    });
  } catch (error) {
    console.error('Error al obtener configuración Gemini:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.guardarConfiguracionGemini = async (req, res) => {
  try {
    const docenteId = req.user?.id || req.body.docenteId;
    const { apiKeyGemini, modeloGemini } = req.body;

    if (!docenteId) {
      return res.status(400).json({ error: 'ID de docente requerido' });
    }

    const usuario = await Usuario.findById(docenteId);

    if (!usuario) {
      return res.status(404).json({ error: 'Docente no encontrado' });
    }

    if (apiKeyGemini !== undefined) {
      usuario.apiKeyGemini = apiKeyGemini && apiKeyGemini.trim() !== '' ? apiKeyGemini.trim() : null;
    }

    if (modeloGemini) {
      const modelosPermitidos = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'];
      if (!modelosPermitidos.includes(modeloGemini)) {
        return res.status(400).json({ error: 'Modelo no válido. Opciones: ' + modelosPermitidos.join(', ') });
      }
      usuario.modeloGemini = modeloGemini;
    }

    await usuario.save();

    res.json({
      success: true,
      mensaje: '✅ Configuración guardada correctamente',
      tieneApiKey: !!usuario.apiKeyGemini,
      modeloGemini: usuario.modeloGemini
    });
  } catch (error) {
    console.error('Error al guardar configuración Gemini:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.probarConexionGemini = async (req, res) => {
  try {
    const docenteId = req.user?.id || req.body.docenteId;
    const { apiKey, modelo } = req.body;

    if (!docenteId) {
      return res.status(400).json({ error: 'ID de docente requerido' });
    }

    let claveAUsar = apiKey;

    if (!claveAUsar) {
      const usuario = await Usuario.findById(docenteId);
      if (!usuario) {
        return res.status(404).json({ error: 'Docente no encontrado' });
      }
      claveAUsar = usuario.apiKeyGemini;
    }

    if (!claveAUsar) {
      return res.status(400).json({
        success: false,
        mensaje: '❌ No hay una API Key configurada. Ingresa una clave para probar.'
      });
    }

    const resultado = await geminiService.probarConexion(claveAUsar, modelo || 'gemini-2.5-flash');

    res.json(resultado);
  } catch (error) {
    console.error('Error al probar conexión Gemini:', error);
    res.status(500).json({
      success: false,
      mensaje: '❌ Error al probar conexión: ' + error.message
    });
  }
};
