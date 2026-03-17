import puppeteer from 'puppeteer';
import { initDb, getAllProperties } from './db.js';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'database.sqlite');

export async function enrichWallapopImages() {
    console.log('Starting Wallapop image enrichment...');
    initDb();

    const db = new Database(dbPath);
    const wallapopProps = db.prepare(
        "SELECT id, url, images FROM properties WHERE source = 'Wallapop' AND url != ''"
    ).all();

    console.log(`Found ${wallapopProps.length} Wallapop properties to enrich.`);

    if (wallapopProps.length === 0) {
        db.close();
        return { enriched: 0, total: 0 };
    }

    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const updateStmt = db.prepare("UPDATE properties SET images = ?, image_url = ? WHERE id = ?");

    let enriched = 0;

    for (const prop of wallapopProps) {
        // Skip if already enriched (has images)
        try {
            const existing = JSON.parse(prop.images || '[]');
            if (existing.length > 0) {
                console.log(`  [SKIP] ${prop.id} - already has ${existing.length} images`);
                continue;
            }
        } catch (e) {
            // images field is not valid JSON, proceed to enrich
        }

        console.log(`  [VISIT] ${prop.url}`);
        const page = await browser.newPage();

        try {
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
            await page.goto(prop.url, { waitUntil: 'networkidle2', timeout: 30000 });

            // Wait a moment for any lazy-loaded content
            await new Promise(r => setTimeout(r, 2000));

            // Extract all carousel image URLs (W640 size, the main carousel images)
            const imageUrls = await page.evaluate(() => {
                const imgs = document.querySelectorAll('wallapop-carousel img[slot="carousel-content"]');
                const urls = [];
                imgs.forEach(img => {
                    const src = img.getAttribute('src');
                    if (src && src.includes('cdn.wallapop.com') && src.includes('pictureSize=W640')) {
                        urls.push(src);
                    }
                });
                return urls;
            });

            if (imageUrls.length > 0) {
                const imagesJson = JSON.stringify(imageUrls);
                updateStmt.run(imagesJson, imageUrls[0], prop.id);
                enriched++;
                console.log(`  [OK] ${prop.id} - found ${imageUrls.length} images`);
            } else {
                console.log(`  [EMPTY] ${prop.id} - no carousel images found`);
            }
        } catch (err) {
            console.error(`  [ERROR] ${prop.id} - ${err.message}`);
        } finally {
            await page.close();
        }
    }

    await browser.close();
    db.close();

    console.log(`Enrichment complete. Enriched ${enriched}/${wallapopProps.length} properties.`);
    return { enriched, total: wallapopProps.length };
}

// Run directly
if (process.argv[1] && process.argv[1].endsWith('enrich-wallapop.js')) {
    enrichWallapopImages();
}
