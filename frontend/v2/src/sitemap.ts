import fs from 'fs';
import path from 'path';
import { db } from './db';

export async function generateSitemap() {
  console.log('Generating sitemap.xml...');
  try {
    const settings = await db.settings.get();
    const siteDomain = (settings.siteDomain || 'https://yononewgamess.com').replace(/\/$/, '');
    const activeApps = await db.apps.find({ status: 'active' });
    
    const todayStr = new Date().toISOString().split('T')[0];

    const staticRoutes = [
      { path: '', priority: '1.0', changefreq: 'daily' },
      { path: 'all-yonoapps', priority: '0.8', changefreq: 'daily' },
      { path: 'about-us', priority: '0.5', changefreq: 'weekly' },
      { path: 'contact-us', priority: '0.5', changefreq: 'weekly' },
      { path: 'privacy-policy', priority: '0.3', changefreq: 'monthly' }
    ];

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    // 1. Static pages
    for (const route of staticRoutes) {
      xml += '  <url>\n';
      xml += `    <loc>${siteDomain}/${route.path}</loc>\n`;
      xml += `    <lastmod>${todayStr}</lastmod>\n`;
      xml += `    <changefreq>${route.changefreq}</changefreq>\n`;
      xml += `    <priority>${route.priority}</priority>\n`;
      xml += '  </url>\n';
    }

    // 2. App detail pages
    for (const app of activeApps) {
      xml += '  <url>\n';
      xml += `    <loc>${siteDomain}/app/${app.slug}</loc>\n`;
      xml += `    <lastmod>${todayStr}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>0.9</priority>\n`;
      xml += '  </url>\n';
    }

    xml += '</urlset>\n';

    // Path definitions
    const publicDir = path.join(__dirname, '..', '..', '..', 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    const sitemapPath = path.join(publicDir, 'sitemap.xml');
    
    fs.writeFileSync(sitemapPath, xml, 'utf-8');
    console.log(`Successfully wrote sitemap.xml to ${sitemapPath} (${activeApps.length} apps indexed)`);
  } catch (error) {
    console.error('Failed to generate sitemap:', error);
  }
}
