const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');

// Extraer texto de PDF
const extractTextFromPDF = async (fileBuffer) => {
    try {
        const data = await pdfParse(fileBuffer);
        return data.text;
    } catch (error) {
        console.error('Error al extraer texto del PDF:', error);
        throw new Error('No se pudo extraer el texto del PDF');
    }
};

// Extraer texto de Word (.docx)
const extractTextFromWord = async (fileBuffer) => {
    try {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        return result.value;
    } catch (error) {
        console.error('Error al extraer texto del Word:', error);
        throw new Error('No se pudo extraer el texto del Word');
    }
};

// Extraer texto de cualquier archivo soportado (usando mimetype, ej: subida directa con multer)
const extractTextFromFile = async (fileBuffer, mimetype) => {
    if (mimetype === 'application/pdf') {
        return await extractTextFromPDF(fileBuffer);
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
               mimetype === 'application/msword') {
        return await extractTextFromWord(fileBuffer);
    } else {
        throw new Error('Formato de archivo no soportado. Usa PDF o Word (.docx)');
    }
};

// ========== NUEVO: Extraer texto por extensión de archivo ==========
// Útil para archivos dentro de un ZIP, donde no viene un mimetype de multer,
// solo el nombre del archivo (ej. "juan_perez.pdf", "maria.docx", "pedro.txt").
const extractTextFromBufferByFilename = async (fileBuffer, filename) => {
    const ext = path.extname(filename).toLowerCase();

    if (ext === '.txt') {
        return fileBuffer.toString('utf8');
    } else if (ext === '.pdf') {
        return await extractTextFromPDF(fileBuffer);
    } else if (ext === '.docx' || ext === '.doc') {
        return await extractTextFromWord(fileBuffer);
    } else {
        throw new Error(`Formato de archivo no soportado: ${ext}. Usa TXT, PDF o Word (.docx)`);
    }
};

module.exports = {
    extractTextFromPDF,
    extractTextFromWord,
    extractTextFromFile,
    extractTextFromBufferByFilename
};
