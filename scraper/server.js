import express from 'express';
import cors from 'cors';
import { getAllProperties } from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/properties', (req, res) => {
    try {
        const properties = getAllProperties();
        res.json(properties);
    } catch (error) {
        console.error('Error fetching properties:', error);
        res.status(500).json({ error: 'Failed to fetch properties' });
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

    exec('npm run scrape', {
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
    console.log('Manual Fotocasa scrape triggered via API...');

    exec('node fotocasa.js', { cwd: __dirname }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Scrape execution error: ${error.message}`);
            return res.status(500).json({ error: 'Failed to run scraper', details: error.message });
        }
        if (stderr) {
            console.error(`Scrape stderr: ${stderr}`);
        }
        console.log(`Scrape output: ${stdout}`);
        res.json({ message: 'Scraping Fotocasa completed successfully', output: stdout });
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

    const TELEGRAM_BOT_TOKEN = '8697484424:AAEJr42MKVEou3GLyJuxQtOo-6wRLT-Ajmw';
    const TELEGRAM_CHAT_ID = '1234162721';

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

    const MISTRAL_API_KEY = '9iA13GPrsECvuCGzbrsuWf1P5ssL3wHO';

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
