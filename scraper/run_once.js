import { runScraper } from './scraper.js';
import { runFotocasaScraper } from './fotocasa.js';
import { runIdealistaScraper } from './idealista.js';
import { initDb, closeDb } from './db.js';

async function runOnce() {
    console.log('Iniciando extracción masiva de emergencia...');
    try {
        await initDb();
        console.log('--- DB Inicializada ---');
        
        console.log('\\n--- Extrayendo Wallapop ---');
        await runScraper();
        
        console.log('\\n--- Extrayendo Idealista ---');
        await runIdealistaScraper('relevance');
        
        console.log('\\n--- Extrayendo Fotocasa ---');
        await runFotocasaScraper('scoring');
        
        console.log('\\n✅ Todas las extracciones iniciales finalizadas con éxito.');
        await closeDb();
        process.exit(0);
    } catch (e) {
        console.error('Error durante la extracción conjunta:', e);
        process.exit(1);
    }
}

runOnce();
