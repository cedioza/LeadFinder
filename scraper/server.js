import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { getAllProperties, initDb, getSearchActivityLogs, getUserAllowedLocations, getUserSettings, upsertUserSettings, pool } from './db.js';
import { runComprehensiveFotocasaScraper } from './fotocasa.js'; // New import

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize DB on startup
try {
    await initDb();
    console.log('Database initialized successfully.');
} catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
}

app.get('/api/properties', async (req, res) => {
    try {
        const allProperties = await getAllProperties();
        const userId = req.query.userId;

        // If no userId provided, return all (backward compat)
        if (!userId) {
            return res.json(allProperties);
        }

        // Check if user is admin — admin sees everything
        const userCheck = await pool.query(
            "SELECT raw_user_meta_data->>'email' as email FROM auth.users WHERE id = $1",
            [userId]
        ).catch(() => null);

        const userEmail = userCheck?.rows?.[0]?.email;

        if (userEmail === 'drask390@gmail.com') {
            return res.json(allProperties);
        }

        // Get allowed locations for this user
        const locResult = await pool.query(
            'SELECT location_name FROM user_allowed_locations WHERE user_id = $1',
            [userId]
        );

        if (locResult.rows.length === 0) {
            // No locations configured → return all (fallback)
            return res.json(allProperties);
        }

        const allowedNames = locResult.rows.map(r => r.location_name.toLowerCase());

        // Filter: property location or province must contain one of the allowed location names
        const filtered = allProperties.filter(prop => {
            const loc = (prop.location || '').toLowerCase();
            const prov = (prop.province || '').toLowerCase();
            return allowedNames.some(name => loc.includes(name) || prov.includes(name));
        });

        res.json(filtered);
    } catch (error) {
        console.error('Error fetching properties:', error);
        res.status(500).json({ error: 'Failed to fetch properties' });
    }
});

app.get('/api/search-activity', async (req, res) => {
    try {
        const logs = await getSearchActivityLogs();
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/user-locations', async (req, res) => {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: 'userId is required' });
    try {
        const locations = await getUserAllowedLocations(userId);
        res.json(locations);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/admin/locations', async (req, res) => {
    try {
        const result = await pool.query('SELECT MIN(id) as id, location_name, idealista_id, fotocasa_id, is_default FROM user_allowed_locations GROUP BY location_name, idealista_id, fotocasa_id, is_default');
        if (result.rows.length === 0) {
            // Seed defaults for Admin if empty
            return res.json([
                { id: 1, location_name: 'Madrid', idealista_id: '0-EU-ES-28-07-001-079', fotocasa_id: '724,14,28,173,0,28079,0,0,0', is_default: true },
                { id: 2, location_name: 'Ciudad Real', idealista_id: '0-EU-ES-13', fotocasa_id: '724,14,13,5,0,13034,0,0,0', is_default: false }
            ]);
        }
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/user/settings', async (req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId is required' });
    try {
        const settings = await getUserSettings(userId);
        res.json(settings || {});
    } catch (error) {
        console.error('Error fetching user settings:', error);
        res.status(500).json({ error: 'Failed to fetch user settings' });
    }
});

app.post('/api/user/settings', async (req, res) => {
    const { userId, filters } = req.body;
    if (!userId || !filters) return res.status(400).json({ error: 'userId and filters are required' });
    try {
        await upsertUserSettings(userId, filters);
        res.json({ success: true });
    } catch (error) {
        console.error('Error saving user settings:', error);
        res.status(500).json({ error: 'Failed to save user settings' });
    }
});

import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.post('/api/scrape/wallapop', (req, res) => {
    console.log('Manual Wallapop scrape triggered via API...');
    const token = req.body.token;

    if (!token) {
        return res.status(400).json({ error: 'Apify API token is required' });
    }

    exec('npm run scrape -- --trigger=manual', {
        cwd: __dirname,
        env: { ...process.env, APIFY_API_TOKEN: token }
    }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Scrape execution error: ${error.message}`);
            return res.status(500).json({ error: 'Failed to run scraper', details: error.message });
        }
        if (stderr) {
            console.error(`Scrape stderr: ${stderr}`);
        }
        console.log(`Scrape output: ${stdout}`);
        res.json({ message: 'Scraping Wallapop completed successfully', output: stdout });
    });
});

app.post('/api/scrape/fotocasa', (req, res) => {
    const sorting = req.body.sorting || 'latest';
    const locationName = req.body.location || 'Valencia';
    const locationId = req.body.locationId || '';
    
    console.log('--- Fotocasa Scrape Triggered ---');
    console.log('Location Name:', locationName);
    console.log('Location ID (from req):', locationId);
    console.log('Sorting:', sorting);

    let command = `node fotocasa.js --sorting=${sorting} --location="${locationName}" --trigger=manual --comprehensive`;
    if (locationId) command += ` --locationId=${locationId}`;

    // Run in background without waiting
    console.log(`[Server] Spawning background scraper: ${command}`);
    const scraperProcess = exec(command, { cwd: __dirname });
    
    scraperProcess.stdout.on('data', (data) => console.log(`[Scraper Output]: ${data}`));
    scraperProcess.stderr.on('data', (data) => console.error(`[Scraper Error]: ${data}`));
    scraperProcess.on('close', (code) => console.log(`[Server] Scraper process exited with code ${code}`));

    res.json({ success: true, message: 'Comprehensive Scraping started in background' });
});

app.post('/api/scrape/idealista', (req, res) => {
    console.log('Manual Idealista scrape triggered via API...');
    const order = req.body.order || 'relevance';
    const sinceDate = req.body.sinceDate || '';
    const locationId = req.body.locationId || '';
    const location = req.body.location || 'Madrid';

    let command = `node idealista.js --order=${order} --trigger=manual --location="${location}" --comprehensive`;
    if (sinceDate) command += ` --sinceDate=${sinceDate}`;
    if (locationId) command += ` --locationId=${locationId}`;

    exec(command, { cwd: __dirname }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Scrape execution error: ${error.message}`);
            return res.status(500).json({ error: 'Failed to run Idealista scraper', details: error.message });
        }
        if (stderr) {
            console.error(`Scrape stderr: ${stderr}`);
        }
        console.log(`Scrape output: ${stdout}`);
        res.json({ message: 'Scraping Idealista completed successfully', output: stdout });
    });
});

app.post('/api/enrich/wallapop', async (req, res) => {
    console.log('Wallapop image enrichment triggered via API...');
    try {
        // Dynamically import to avoid loading Puppeteer on server start
        const { enrichWallapopImages } = await import('./enrich-wallapop.js');
        const result = await enrichWallapopImages();
        res.json({ message: 'Wallapop image enrichment completed', ...result });
    } catch (error) {
        console.error(`Enrichment error: ${error.message}`);
        res.status(500).json({ error: 'Failed to enrich images', details: error.message });
    }
});

app.post('/api/contact/telegram', async (req, res) => {
    console.log('Telegram contact triggered via API...');
    const { propertyId, message } = req.body;

    if (!propertyId || !message) {
        return res.status(400).json({ error: 'propertyId and message are required' });
    }

    const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

    try {
        const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
        console.log('Attempting to send message to Telegram...', { chat_id: TELEGRAM_CHAT_ID, text_preview: message.substring(0, 100) });

        let telegramRes = await fetch(telegramUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });

        let telegramData = await telegramRes.json();

        // Fallback: If HTML parsing fails (common with LLM unclosed tags), retry as plain text
        if (!telegramData.ok && telegramData.description && telegramData.description.includes('can\'t parse entities')) {
            console.warn('Telegram HTML parsing failed, retrying with plain text...');
            telegramRes = await fetch(telegramUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: message.replace(/<[^>]*>/g, '') // Strip tags for plain text fallback
                })
            });
            telegramData = await telegramRes.json();
        }

        if (telegramData.ok) {
            console.log('Telegram message sent successfully');
            res.json({ success: true, message: 'Message sent via Telegram', telegramResponse: telegramData });
        } else {
            console.error('Telegram API final error:', telegramData);
            res.status(500).json({ error: 'Telegram API error', details: telegramData });
        }
    } catch (error) {
        console.error('Failed to send Telegram message:', error.message);
        res.status(500).json({ error: 'Failed to send message', details: error.message });
    }
});

app.post('/api/contact/generate-template', async (req, res) => {
    console.log('Generating message template with Mistral AI...');
    const { propertyData } = req.body;

    if (!propertyData) {
        return res.status(400).json({ error: 'propertyData is required' });
    }

    const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;

    const prompt = `Eres un agente inmobiliario experto y persuasivo. Escribe un mensaje corto (máximo 4 párrafos cortos) de contacto inicial por WhatsApp o texto para el propietario de la siguiente vivienda.
Tu objetivo es captar al cliente ofreciendo tus servicios para ayudarle a vender la propiedad más rápido y a mejor precio, de forma profesional y amable. No seas demasiado agresivo.

Datos de la propiedad:
- Título: ${propertyData.title}
- Precio: ${propertyData.price}€
- Ubicación: ${propertyData.street}, ${propertyData.zipCode}, ${propertyData.location}
- Tamaño: ${propertyData.sqft}m²
- Habitaciones: ${propertyData.beds}

Usa HTML básico (<b>, <i>) para resaltar lo importante si lo deseas, pero mantén el formato limpio para Telegram. Incluye espacios.`;

    try {
        const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${MISTRAL_API_KEY}`
            },
            body: JSON.stringify({
                model: 'mistral-small-latest',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        const data = await response.json();

        if (data.choices && data.choices[0] && data.choices[0].message) {
            const generatedMessage = data.choices[0].message.content;

            // Add the property link at the end for context
            const finalMessage = `${generatedMessage}\n\n<i>Anuncio original: <a href="${propertyData.url}">Enlace</a></i>`;

            res.json({ success: true, message: finalMessage });
        } else {
            console.error('Mistral API unexpected response:', data);
            res.status(500).json({ error: 'Failed to generate message from Mistral API', details: data });
        }
    } catch (error) {
        console.error('Failed to call Mistral API:', error.message);
        res.status(500).json({ error: 'Network error calling Mistral API', details: error.message });
    }
});

app.post('/api/whatsapp/generate-template', async (req, res) => {
    console.log('Generating WhatsApp Template for YCloud with Mistral AI...');
    const { promptText, propertyData } = req.body;

    const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;

    // Structured prompt explaining YCloud format for AI
    let prompt = `Eres un experto en API de WhatsApp Business y YCloud. Genera una estructura JSON válida que cumpla con el modelo 'WhatsappTemplateCreateRequest' de YCloud.
    
    Reglas de la estructura que debes devolver:
    1. Debe ser un objeto JSON único con:
       - 'name': Nombre único (letras minúsculas, números y guiones bajos). ej: 'plantilla_contacto_inmueble'.
       - 'language': 'es' (Español).
       - 'category': Un valor de: 'AUTHENTICATION', 'MARKETING', 'UTILITY'. Generalmente utiliza 'MARKETING' u 'UTILITY'.
       - 'components': Una lista de componentes. Debe haber un componente de tipo 'BODY'.
    
    Detalles de 'components':
    - Componente BODY: obligatorio. 'type': 'BODY', 'text': Texto del mensaje (máximo 1024 chars). Puedes usar variables {{1}}, {{2}} para datos dinámicos.
    - Componente HEADER (opcional): 'type': 'HEADER', 'format': 'TEXT', 'text': Máximo 60 chars.
    - Componente BUTTONS (opcional): 'type': 'BUTTONS', 'buttons': Lista de botones. ej: Tipo 'PHONE_NUMBER' o 'URL'.
    
    Datos a integrar en el texto del BODY o Header si se desea:
    - Contexto/Instrucción del usuario: ${promptText || 'Contacto inicial para venta de vivienda'}
    ${propertyData ? `- Propiedad: ${JSON.stringify(propertyData)}` : ''}

    DEVUELVE SOLO EL JSON ESTRUCTURADO SIN TEXTO ADICIONAL NI COMENTARIOS.`;

    try {
        const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${MISTRAL_API_KEY}`
            },
            body: JSON.stringify({
                model: 'mistral-small-latest',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.5, // Lower temperature for more accurate JSON structures
                max_tokens: 800
            })
        });

        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
            let content = data.choices[0].message.content.trim();
            
            // Clean markdown syntax around JSON if any
            if (content.startsWith('```json')) {
                content = content.replace(/^```json/, '').replace(/```$/, '').trim();
            } else if (content.startsWith('```')) {
                content = content.replace(/^```/, '').replace(/```$/, '').trim();
            }

            try {
                const templateRequest = JSON.parse(content);
                res.json({ success: true, data: templateRequest });
            } catch (err) {
                console.error('Failed to parse AI response as JSON:', content);
                res.status(500).json({ error: 'AI did not return valid JSON', rawContent: content });
            }
        } else {
            res.status(500).json({ error: 'Failed to generate template from Mistral API', details: data });
        }
    } catch (error) {
        console.error('Mistral API error:', error.message);
        res.status(500).json({ error: 'Network error calling Mistral API' });
    }
});

app.post('/api/whatsapp/templates', async (req, res) => {
    const { templateData, wabaId } = req.body;
    const YCLOUD_API_KEY = process.env.YCLOUD_API_KEY;

    if (!templateData) {
        return res.status(400).json({ error: 'templateData is required' });
    }

    try {
        const response = await fetch('https://api.ycloud.com/v2/whatsapp/templates', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': YCLOUD_API_KEY
            },
            body: JSON.stringify({
                ...templateData,
                wabaId: wabaId || process.env.YCLOUD_WABA_ID || 'dummy-waba-id' // Fallback
            })
        });

        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        console.error('YCloud API error:', error.message);
        res.status(500).json({ error: 'Failed to communicate with YCloud API' });
    }
});

app.use(express.static(path.join(__dirname, '../dist')));

app.get(/.*/, (req, res, next) => {
    if (req.url.startsWith('/api')) {
        return next();
    }
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Scraper API server running on http://localhost:${PORT}`);
});
