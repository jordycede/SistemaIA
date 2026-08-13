const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    const modelos = [
        'gemini-pro',        // El que usabas antes (probablemente)
        'gemini-1.5-flash',  // El nuevo
        'gemini-1.5-pro',    // El nuevo pro
        'gemini-2.0-flash-exp' // El más nuevo
    ];

    for (const modelo of modelos) {
        try {
            console.log(`🔍 Probando ${modelo}...`);
            const model = genAI.getGenerativeModel({ model: modelo });
            const result = await model.generateContent('Di "OK"');
            console.log(`✅ ${modelo} FUNCIONA!\n`);
            return;
        } catch (error) {
            console.log(`❌ ${modelo} NO funciona\n`);
        }
    }
    console.log('❌ NINGÚN modelo funciona. Tu API Key no tiene acceso a Gemini.');
}

test();
