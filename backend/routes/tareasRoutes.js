const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Tarea = require('../models/Tarea');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdfParse = require('pdf-parse');

// Configurar multer para PDFs
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = './uploads/temp';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `pdf_${Date.now()}_${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// ✅ PROCESAR PDF CON GEMINI
router.post('/procesar-pdf', auth, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ningún archivo PDF' });
    }

    const filePath = req.file.path;

    // 1. Leer el PDF y extraer texto
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    const textoExtraido = pdfData.text;

    // 2. Limpiar el texto (eliminar saltos de línea excesivos, espacios, etc.)
    const textoLimpio = textoExtraido
      .replace(/\s+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // 3. Usar Gemini para mejorar y estructurar el texto
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
    Eres un asistente académico. El siguiente texto ha sido extraído de un PDF que un docente subirá como material para que los estudiantes hagan un resumen.

    Tu tarea es:
    1. Limpiar y corregir errores ortográficos/gramaticales menores si los hay.
    2. Estructurar el texto en párrafos coherentes si está desordenado.
    3. Mantener el contenido original sin añadir ni quitar información relevante.
    4. Si el texto es muy largo (más de 3000 caracteres), prioriza mantener la información más relevante.

    Texto extraído del PDF:
    ---
    ${textoLimpio}
    ---

    Devuelve SOLO el texto limpio y estructurado, sin ningún otro comentario.
    `;

    const result = await model.generateContent(prompt);
    const textoFinal = result.response.text();

    // 4. Eliminar el archivo temporal
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      texto: textoFinal,
      longitud: textoFinal.length
    });

  } catch (error) {
    console.error('Error al procesar PDF:', error);
    // Limpiar archivo temporal si existe
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Error al procesar el PDF: ' + error.message });
  }
});

module.exports = router;
