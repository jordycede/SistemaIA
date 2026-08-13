const { GoogleGenerativeAI } = require('@google/generative-ai');

// Clave por defecto del sistema
const DEFAULT_API_KEY = process.env.GEMINI_API_KEY;

// Función para obtener el cliente de Gemini
const getGeminiClient = (apiKey) => {
  const key = apiKey || DEFAULT_API_KEY;
  if (!key) {
    throw new Error('No se ha configurado una API Key de Gemini');
  }
  return new GoogleGenerativeAI(key);
};

// ========== IDENTIFICACIÓN DE ESTUDIANTES POR CONTENIDO DEL DOCUMENTO ==========
// Recibe un array de { index, archivo, contenido } y busca dentro del TEXTO
// de cada documento algún indicio del nombre del estudiante (portada, encabezado, firma, etc.)
exports.identificarEstudiantes = async (documentos, listaEstudiantes, apiKey, modelo = 'gemini-2.5-flash') => {
  try {
    const genAI = getGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: modelo });

    // Limitamos el contenido de cada doc para no disparar el prompt (con el inicio suele bastar,
    // ya que el nombre normalmente aparece en portada/encabezado)
    const MAX_CHARS = 1500;

    const prompt = `
      Eres un asistente que identifica a qué estudiante pertenece cada documento entregado,
      basándote en el CONTENIDO del documento (no en el nombre del archivo, que puede ser genérico).

      LISTA DE ESTUDIANTES REGISTRADOS (id y nombre):
      ${listaEstudiantes.map(e => `- ID: ${e._id} | Nombre: ${e.nombre}`).join('\n')}

      DOCUMENTOS (cada uno con un ÍNDICE numérico fijo y un extracto de su contenido,
      donde puede aparecer el nombre del estudiante en portada, encabezado, pie de página o firma):
      ${documentos.map(d => `
      --- ÍNDICE ${d.index} (archivo: ${d.archivo}) ---
      ${(d.contenido || '').substring(0, MAX_CHARS)}
      `).join('\n')}

      INSTRUCCIONES:
      1. Para cada documento, busca en su contenido el nombre del estudiante (puede tener tildes,
         mayúsculas distintas, orden Apellido-Nombre invertido, o estar incompleto).
      2. Compara ese nombre encontrado contra la lista de estudiantes registrados y determina la
         coincidencia más probable.
      3. Si no encuentras ningún nombre en el contenido, o el nombre encontrado no coincide con
         confianza razonable con ningún estudiante de la lista, responde "estudianteId": null y
         "confianza": "baja".
      4. No inventes estudiantes que no estén en la lista. No repitas el mismo estudianteId para
         dos documentos distintos salvo que sea claramente el mismo estudiante.
      5. DEBES devolver una entrada por CADA índice listado arriba, ni más ni menos, y el campo
         "index" debe coincidir EXACTAMENTE con el número dado (es la clave real para procesar tu
         respuesta).

      RESPONDE SOLO EN JSON VÁLIDO, sin texto adicional ni backticks, con este formato exacto:
      [
        {"index": 0, "nombreEncontrado": "nombre tal cual aparece en el documento o null", "estudianteId": "id_o_null", "confianza": "alta|media|baja"}
      ]
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const identificaciones = JSON.parse(jsonStr);

    // Blindaje: si el LLM se salta algún índice, lo completamos como "no identificado"
    const porIndice = new Map(identificaciones.map(id => [Number(id.index), id]));
    return documentos.map(d => {
      const encontrado = porIndice.get(d.index);
      if (!encontrado) {
        return {
          index: d.index,
          archivo: d.archivo,
          estudianteId: null,
          confianza: 'baja',
          nombreEncontrado: null
        };
      }
      return {
        index: d.index,
        archivo: d.archivo,
        estudianteId: encontrado.estudianteId,
        confianza: encontrado.confianza,
        nombreEncontrado: encontrado.nombreEncontrado || null
      };
    });

  } catch (error) {
    console.error('Error identificando estudiantes con Gemini:', error);
    throw error;
  }
};

// ========== NUEVO/CORREGIDO: evaluarResumen con retroalimentación por criterio (CRITERIO 6) ==========
exports.evaluarResumen = async (textoOriginal, resumen, rubrica, apiKey, modelo = 'gemini-2.5-flash') => {
  try {
    const genAI = getGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: modelo });

    const prompt = `
      Evalúa el siguiente resumen del estudiante utilizando esta rúbrica:

      TEXTO ORIGINAL:
      ${textoOriginal}

      RESUMEN DEL ESTUDIANTE:
      ${resumen}

      RÚBRICA DE EVALUACIÓN:
      ${rubrica.criterios.map(c =>
        `- ${c.nombre}: ${c.porcentaje}% - ${c.descripcion}`
      ).join('\n')}

      INSTRUCCIONES:
      1. Evalúa el resumen según cada criterio de la rúbrica.
      2. Para CADA criterio, escribe un comentario breve (1-2 frases) explicando específicamente
         por qué obtuvo esa puntuación en ESE criterio: qué hizo bien o qué le faltó, de forma
         concreta y vinculada solo a ese criterio (no repitas el mismo comentario en todos).
      3. Calcula la nota final (0-10) según la ponderación.
      4. Da 3 fortalezas específicas (retroalimentación general, sobre todo el trabajo).
      5. Da 3 áreas de mejora concretas (retroalimentación general, sobre todo el trabajo).
      6. Da una recomendación general.

      RESPUESTA EN FORMATO JSON EXACTO (sin texto adicional):
      {
        "nota": 8.5,
        "detalleCriterios": [
          {
            "criterio": "Comprensión del texto original",
            "puntuacion": 8,
            "maximo": 10,
            "comentario": "Explica correctamente la idea central, pero omite uno de los argumentos secundarios del texto original."
          }
        ],
        "fortalezas": ["fortaleza 1", "fortaleza 2", "fortaleza 3"],
        "mejoras": ["mejora 1", "mejora 2", "mejora 3"],
        "recomendacion": "Recomendación general"
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error('Error en Gemini:', error);
    throw error;
  }
};

// Función para probar la conexión
exports.probarConexion = async (apiKey, modelo = 'gemini-2.5-flash') => {
  try {
    const genAI = getGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: modelo });

    const result = await model.generateContent('Responde solo con "OK" si estás funcionando correctamente.');
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      mensaje: '✅ Conexión exitosa con Gemini',
      modelo: modelo,
      respuesta: text.trim()
    };
  } catch (error) {
    console.error('Error probando conexión Gemini:', error);
    return {
      success: false,
      mensaje: '❌ Error al conectar con Gemini: ' + (error.message || 'Verifica tu API Key')
    };
  }
};
