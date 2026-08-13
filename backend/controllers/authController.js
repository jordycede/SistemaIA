const Usuario = require('../models/Usuario');
const Estudiante = require('../models/Estudiante');
const Asignatura = require('../models/Asignatura');
const jwt = require('jsonwebtoken'); // <-- AGREGAR ESTO

// Controlador de Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar que lleguen los datos
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email y contraseña son obligatorios'
      });
    }

    // 1. Buscar en Usuarios (Admin o Docente)
    let usuario = await Usuario.findOne({ email, password })
      .populate('departamentoId')
      .populate('asignaturas');

    // 2. Si no existe en Usuarios, buscar en Estudiantes
    if (!usuario) {
      const estudiante = await Estudiante.findOne({ email, password })
        .populate('asignaturaId')
        .populate('docenteId');

      if (estudiante) {
        // Generar token para estudiante
        const token = jwt.sign(
          {
            id: estudiante._id,
            rol: 'estudiante',
            email: estudiante.email
          },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        // Devolver datos del estudiante con token
        return res.json({
          token: token,
          id: estudiante._id,
          nombre: estudiante.nombre,
          email: estudiante.email,
          rol: 'estudiante',
          asignaturaId: estudiante.asignaturaId,
          docenteId: estudiante.docenteId
        });
      }
    }

    // 3. Si no existe en ningún lado, error
    if (!usuario) {
      return res.status(401).json({
        error: '❌ Credenciales incorrectas'
      });
    }

    // 4. Generar token para admin o docente
    const token = jwt.sign(
      {
        id: usuario._id,
        rol: usuario.rol,
        email: usuario.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 5. Devolver datos del admin o docente con token
    res.json({
      token: token, // <-- AGREGAR TOKEN
      id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      departamentoId: usuario.departamentoId || null,
      asignaturas: usuario.asignaturas || []
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      error: 'Error en el servidor: ' + error.message
    });
  }
};
