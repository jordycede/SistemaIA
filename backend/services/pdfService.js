const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const AdmZip = require('adm-zip');

// ========== EXTRACCIÓN DE TEXTO PLANO POR TIPO ==========

const extraerTextoPDF = async (fileBuffer) => {
    const data = await pdfParse(fileBuffer);
    return data.text;
};

const extraerTextoWord = async (fileBuffer) => {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return result.value;
};

// Busca dentro de un ZIP el primer archivo PDF o Word y extrae su texto
const extraerTextoDesdeZip = async (fileBuffer) => {
    const zip = new AdmZip(fileBuffer);
    const entries = zip.getEntries();

    const entryValido = entries.find(entry => {
        if (entry.isDirectory) return false;
        const nombre = entry.entryName.toLowerCase();
        return nombre.endsWith('.pdf') || nombre.endsWith('.docx') || nombre.endsWith('.doc');
    });

    if (!entryValido) {
        throw new Error('El ZIP no contiene ningún archivo PDF o Word con la actividad');
    }

    const nombre = entryValido.entryName.toLowerCase();
    const contenidoBuffer = entryValido.getData();

    if (nombre.endsWith('.pdf')) {
        return await extraerTextoPDF(contenidoBuffer);
    } else {
        return await extraerTextoWord(contenidoBuffer);
    }
};

// ========== PUNTO DE ENTRADA PÚBLICO ==========
// Recibe cualquier archivo soportado (PDF, Word o ZIP) y devuelve los datos estructurados
const extractDatosFromArchivo = async (fileBuffer, mimetype, nombreArchivo = '') => {
    try {
        let textoCompleto = '';

        const esZip = mimetype === 'application/zip' ||
                      mimetype === 'application/x-zip-compressed' ||
                      nombreArchivo.toLowerCase().endsWith('.zip');

        const esWord = mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                       mimetype === 'application/msword';

        const esPDF = mimetype === 'application/pdf';

        if (esZip) {
            textoCompleto = await extraerTextoDesdeZip(fileBuffer);
        } else if (esWord) {
            textoCompleto = await extraerTextoWord(fileBuffer);
        } else if (esPDF) {
            textoCompleto = await extraerTextoPDF(fileBuffer);
        } else {
            throw new Error('Formato de archivo no soportado. Usa PDF, Word o ZIP.');
        }

        return extraerDatosEstructurados(textoCompleto);
    } catch (error) {
        console.error('Error al extraer datos del archivo:', error);
        throw new Error(error.message || 'No se pudo extraer el texto del archivo. Asegúrate de que sea un archivo válido.');
    }
};

// Mantiene compatibilidad con el nombre anterior (solo PDF)
const extractTextFromPDF = async (fileBuffer) => {
    return await extractDatosFromArchivo(fileBuffer, 'application/pdf');
};

// ========== EXTRAER DATOS ESTRUCTURADOS DEL TEXTO ==========
const extraerDatosEstructurados = (texto) => {
    const datos = {
        titulo: '',
        asignatura: '',
        fechaLimite: '',
        textoOriginal: '',
        objetivos: '',        // 👈 NUEVO
        instrucciones: '',    // 👈 NUEVO
        rubrica: {
            criterios: []
        }
    };

    // 1. EXTRAER TÍTULO (SIN CAMBIOS — igual que antes)
    const tituloMatch = texto.match(/(?:Título|Titulo|Tarea):\s*([^\n]+)/i);
    if (tituloMatch) {
        datos.titulo = tituloMatch[1].trim();
    }

    // 2. EXTRAER ASIGNATURA (SIN CAMBIOS)
    const asignaturaMatch = texto.match(/Asignatura:\s*([^\n]+)/i);
    if (asignaturaMatch) {
        datos.asignatura = asignaturaMatch[1].trim();
    }

    // 3. EXTRAER FECHA LÍMITE (SIN CAMBIOS)
    const fechaMatch = texto.match(/Fecha\s*(?:límite|limite):\s*([^\n]+)/i);
    if (fechaMatch) {
        const fechaStr = fechaMatch[1].trim();
        const fechaConvertida = convertirFecha(fechaStr);
        if (fechaConvertida) {
            datos.fechaLimite = fechaConvertida;
        } else {
            datos.fechaLimite = fechaStr;
        }
    }

    // 3.5 EXTRAER OBJETIVOS (NUEVO)
    const objetivosMatch = texto.match(/Objetivos?(?:\s+general(?:es)?)?\s*:?\s*([\s\S]*?)(?=Instrucciones|Rúbrica|Texto\s*original|$)/i);
    if (objetivosMatch) {
        datos.objetivos = objetivosMatch[1].trim();
    }

    // 3.6 EXTRAER INSTRUCCIONES (NUEVO)
    const instruccionesMatch = texto.match(/Instrucciones(?:\s*para\s*el\s*estudiante)?\s*:?\s*([\s\S]*?)(?=Rúbrica|Criterio|Texto\s*original|$)/i);
    if (instruccionesMatch) {
        datos.instrucciones = instruccionesMatch[1].trim();
    }

    // 4. EXTRAER TEXTO ORIGINAL (SIN CAMBIOS)
    const textoMatch = texto.match(/(?:Texto original(?: a resumir)?):?\s*([\s\S]*?)(?=Rúbrica|Criterio|$)/i);
    if (textoMatch) {
        datos.textoOriginal = textoMatch[1].trim();
    }

    // 5. EXTRAER RÚBRICA (SIN CAMBIOS)
    const rubricaMatch = texto.match(/Rúbrica(?: de Evaluación)?:?\s*([\s\S]*?)(?=$)/i);
    if (rubricaMatch) {
        const rubricaTexto = rubricaMatch[1];
        const criterios = extraerCriterios(rubricaTexto);
        if (criterios.length > 0) {
            datos.rubrica.criterios = criterios;
        }
    }

    return datos;
};

// ========== EXTRAER CRITERIOS DE LA RÚBRICA ==========
const extraerCriterios = (texto) => {
    const criterios = [];
    const lineas = texto.split('\n').filter(line => line.trim() !== '');

    const patronCriterio = /^([^0-9%]+?)\s*(\d+)%\s*(.*?)$/i;
    const patronAlternativo = /^([^|]+)\|\s*(\d+)%\s*\|?\s*(.*)$/;

    let i = 0;
    while (i < lineas.length) {
        const linea = lineas[i].trim();

        let match = linea.match(patronCriterio);
        if (match) {
            const nombre = match[1].trim();
            const porcentaje = parseInt(match[2]);
            const descripcion = match[3] ? match[3].trim() : '';

            let descripcionCompleta = descripcion;
            if (!descripcionCompleta && i + 1 < lineas.length) {
                const siguienteLinea = lineas[i + 1].trim();
                if (!siguienteLinea.match(patronCriterio) && !siguienteLinea.match(patronAlternativo)) {
                    descripcionCompleta = siguienteLinea;
                    i++;
                }
            }

            criterios.push({
                nombre: nombre,
                porcentaje: porcentaje,
                descripcion: descripcionCompleta || 'Sin descripción'
            });
        } else {
            match = linea.match(patronAlternativo);
            if (match) {
                const nombre = match[1].trim();
                const porcentaje = parseInt(match[2]);
                const descripcion = match[3] ? match[3].trim() : 'Sin descripción';

                criterios.push({
                    nombre: nombre,
                    porcentaje: porcentaje,
                    descripcion: descripcion
                });
            }
        }
        i++;
    }

    if (criterios.length === 0) {
        return extraerCriteriosTabla(texto);
    }

    return criterios;
};

// ========== EXTRAER CRITERIOS EN FORMATO DE TABLA ==========
const extraerCriteriosTabla = (texto) => {
    const criterios = [];
    const lineas = texto.split('\n').filter(line => line.trim() !== '');

    let i = 0;
    const patronPorcentaje = /(\d+)%/;

    while (i < lineas.length) {
        const linea = lineas[i].trim();

        const partes = linea.split('|').map(p => p.trim());
        if (partes.length >= 3 && patronPorcentaje.test(partes[1])) {
            const nombre = partes[0];
            const porcentajeMatch = partes[1].match(patronPorcentaje);
            const porcentaje = porcentajeMatch ? parseInt(porcentajeMatch[1]) : 0;
            const descripcion = partes[2] || 'Sin descripción';

            criterios.push({
                nombre: nombre,
                porcentaje: porcentaje,
                descripcion: descripcion
            });
        } else {
            const match = linea.match(/^([^0-9%]+?)\s*(\d+)%\s*(.*)$/);
            if (match) {
                criterios.push({
                    nombre: match[1].trim(),
                    porcentaje: parseInt(match[2]),
                    descripcion: match[3] ? match[3].trim() : 'Sin descripción'
                });
            }
        }
        i++;
    }

    return criterios;
};

// ========== CONVERTIR FECHA A FORMATO YYYY-MM-DD ==========
const convertirFecha = (fechaStr) => {
    let match = fechaStr.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (match) {
        const dia = match[1].padStart(2, '0');
        const mes = match[2].padStart(2, '0');
        const anio = match[3];
        return `${anio}-${mes}-${dia}`;
    }

    match = fechaStr.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (match) {
        const anio = match[1];
        const mes = match[2].padStart(2, '0');
        const dia = match[3].padStart(2, '0');
        return `${anio}-${mes}-${dia}`;
    }

    return null;
};

module.exports = {
    extractTextFromPDF,
    extractDatosFromArchivo
};
