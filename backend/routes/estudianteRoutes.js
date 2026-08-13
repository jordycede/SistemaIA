const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const {
  getTareas,
  getTareaDetalle,
  entregarResumen,
  entregarConArchivo,
  eliminarEntrega,
  getResultados,
  getHistorial,
  getPerfil
} = require('../controllers/estudianteController');

// ========== multer con diskStorage: guarda el archivo original de la entrega ==========
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/entregas';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, `entrega_${Date.now()}_${file.originalname}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/msword' // .doc
    ];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten archivos PDF o Word (.docx)'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: fileFilter
});

// Tareas
router.get('/tareas', getTareas);
router.get('/tareas/:id', getTareaDetalle);

// Entregas
router.post('/entregar', entregarResumen);
router.post('/entregar-archivo', upload.single('archivo'), entregarConArchivo);
router.delete('/entrega/:id', eliminarEntrega);

// Resultados
router.get('/resultados', getResultados);
router.get('/historial', getHistorial);

// Perfil
router.get('/perfil', getPerfil);

module.exports = router;
