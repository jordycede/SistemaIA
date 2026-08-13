const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const auth = require('../middleware/auth');
const pdfService = require('../services/pdfService');

const upload = multer({ dest: 'uploads/' });

const storage = multer.memoryStorage();

const allowedTypesArchivoTarea = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'application/zip',
    'application/x-zip-compressed'
];

const fileFilterArchivoTarea = (req, file, cb) => {
    if (allowedTypesArchivoTarea.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten archivos PDF, Word o ZIP'), false);
    }
};

const uploadArchivoTarea = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: fileFilterArchivoTarea
});

const storageDocumentoTarea = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/tareas';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, `tarea_${Date.now()}_${file.originalname}`);
    }
});

const allowedTiposDocumentoFuente = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
];

const uploadDocumentoTarea = multer({
    storage: storageDocumentoTarea,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (allowedTiposDocumentoFuente.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('El documento fuente debe ser PDF o Word'), false);
        }
    }
});

const {
    getEstudiantes,
    agregarEstudiante,
    importarEstudiantes,
    updateEstudiante,
    deleteEstudiante,
    getTareas,
    crearTarea,
    updateTarea,
    deleteTarea,
    getEntregasByTarea,
    calificarIndividual,
    calificarMasiva,
    descargarReporte,
    exportarNotasExcel,
    descargarInformeIndividual,
    descargarEntregasZip,          // 👈 NUEVO
    getEstadisticasDocente,
    getConfiguracionGemini,
    guardarConfiguracionGemini,
    probarConexionGemini
} = require('../controllers/docenteController');

// ========== ESTUDIANTES ==========
router.get('/estudiantes', getEstudiantes);
router.post('/estudiantes', agregarEstudiante);
router.post('/estudiantes/importar', upload.single('archivo'), importarEstudiantes);
router.put('/estudiantes/:id', updateEstudiante);
router.delete('/estudiantes/:id', deleteEstudiante);

// ========== TAREAS ==========
router.get('/tareas', getTareas);
router.post('/tareas', uploadDocumentoTarea.single('documentoFuente'), crearTarea);
router.put('/tareas/:id', uploadDocumentoTarea.single('documentoFuente'), updateTarea);
router.delete('/tareas/:id', deleteTarea);

// ========== CALIFICACIONES ==========
router.get('/entregas/:tareaId', getEntregasByTarea);
router.post('/calificar/individual', calificarIndividual);
router.post('/calificar/masiva', upload.single('zip'), calificarMasiva);

// ========== REPORTES ==========
router.get('/reporte/:tareaId', descargarReporte);
router.get('/exportar-notas/:tareaId', exportarNotasExcel);
router.get('/informe-individual/:tareaId/:estudianteId', descargarInformeIndividual);
router.get('/descargar-entregas/:tareaId', descargarEntregasZip);   // 👈 NUEVO

// ========== ESTADÍSTICAS ==========
router.get('/estadisticas', getEstadisticasDocente);

// ========== PROCESAR ARCHIVO DE TAREA (PDF, Word o ZIP) ==========
router.post('/procesar-pdf', auth, uploadArchivoTarea.single('pdfFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se ha subido ningún archivo' });
        }

        const datosExtraidos = await pdfService.extractDatosFromArchivo(
            req.file.buffer,
            req.file.mimetype,
            req.file.originalname
        );

        res.json({
            success: true,
            datos: datosExtraidos
        });

    } catch (error) {
        console.error('Error en /procesar-pdf:', error);
        res.status(500).json({
            error: 'Error al procesar el archivo: ' + error.message
        });
    }
});

// ========== CONFIGURACIÓN GEMINI ==========
router.get('/configuracion-gemini', auth, getConfiguracionGemini);
router.post('/configuracion-gemini', auth, guardarConfiguracionGemini);
router.post('/probar-gemini', auth, probarConexionGemini);

module.exports = router;
