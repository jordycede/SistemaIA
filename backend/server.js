const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Cargar variables de entorno PRIMERO
dotenv.config();

const connectDB = require('./config/database');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const docenteRoutes = require('./routes/docenteRoutes');
const estudianteRoutes = require('./routes/estudianteRoutes');

// Crear servidor
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // MODIFICADO
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // MODIFICADO

// Conectar a MongoDB
connectDB();

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/docente', docenteRoutes);
app.use('/api/estudiante', estudianteRoutes);
app.use('/uploads', express.static('uploads'));

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ mensaje: '🚀 Servidor funcionando correctamente' });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
