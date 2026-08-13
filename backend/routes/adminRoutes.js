const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  crearDepartamento,
  getDepartamentos,
  updateDepartamento,
  deleteDepartamento,
  crearAsignatura,
  getAsignaturas,
  updateAsignatura,
  deleteAsignatura,
  registrarDocente,
  getDocentes,
  updateDocente,
  deleteDocente,
  // ===== NUEVO: configuración del sistema =====
  getConfiguracionSistema,
  guardarConfiguracionSistema
} = require('../controllers/adminController');

// Dashboard
router.get('/dashboard', getDashboardStats);

// Departamentos
router.post('/departamentos', crearDepartamento);
router.get('/departamentos', getDepartamentos);
router.put('/departamentos/:id', updateDepartamento);
router.delete('/departamentos/:id', deleteDepartamento);

// Asignaturas
router.post('/asignaturas', crearAsignatura);
router.get('/asignaturas', getAsignaturas);
router.put('/asignaturas/:id', updateAsignatura);
router.delete('/asignaturas/:id', deleteAsignatura);

// Docentes
router.post('/docentes', registrarDocente);
router.get('/docentes', getDocentes);
router.put('/docentes/:id', updateDocente);
router.delete('/docentes/:id', deleteDocente);

// ========== NUEVO: Configuración del sistema (API Key por defecto) ==========
router.get('/configuracion', getConfiguracionSistema);
router.post('/configuracion', guardarConfiguracionSistema);

module.exports = router;
