import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { db, connectDb } from './db';
import bcrypt from 'bcryptjs';
import { generateSitemap } from './sitemap';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

import fs from 'fs';

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Disable caching for all API routes
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});

// Serve scraped reference folders as static assets
// This allows the frontend to retrieve actual logo/banner assets parsed during seeding
app.use('/scrapperv2', express.static(path.join(__dirname, '..', '..', '..', '..', 'scrapperv2')));

// Serve custom uploads
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// --- File Upload Endpoint (Base64) ---
app.post('/api/upload', async (req: Request, res: Response) => {
  const { filename, base64Data } = req.body;
  if (!filename || !base64Data) {
    return res.status(400).json({ message: 'Filename and base64Data are required.' });
  }

  try {
    // Strip data url prefix if exists (e.g. "data:image/png;base64,")
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let buffer: Buffer;
    if (matches && matches.length === 3) {
      buffer = Buffer.from(matches[2], 'base64');
    } else {
      buffer = Buffer.from(base64Data, 'base64');
    }

    const uniqueName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = path.join(UPLOADS_DIR, uniqueName);
    
    fs.writeFileSync(filePath, buffer);
    res.status(201).json({ url: `/uploads/${uniqueName}` });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Failed to write uploaded file.' });
  }
});

// Auth Gate Middleware
const adminAuth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required.' });
  }

  const token = authHeader.split(' ')[1];
  const settings = await db.settings.get();

  // Simple token matching the email for admin panel operations
  if (token === `session-${settings.adminEmail}`) {
    next();
  } else {
    res.status(403).json({ message: 'Invalid admin credentials.' });
  }
};

// -------------------------------------------------------------
// REST API ROUTES
// -------------------------------------------------------------

// --- Auth Endpoints ---
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const settings = await db.settings.get();
  
  const emailMatch = email.toLowerCase() === settings.adminEmail?.toLowerCase();
  const passwordMatch = settings.adminPasswordHash ? await bcrypt.compare(password, settings.adminPasswordHash) : false;

  if (emailMatch && passwordMatch) {
    res.json({ token: `session-${settings.adminEmail}` });
  } else {
    res.status(401).json({ message: 'Incorrect email or password.' });
  }
});

app.get('/api/auth/verify', adminAuth, (req: Request, res: Response) => {
  res.json({ valid: true });
});

// --- App Endpoints ---
app.get('/api/apps', async (req: Request, res: Response) => {
  const { category, featured, status } = req.query;
  const filter: any = {};

  if (category) filter.category = category as string;
  if (featured !== undefined) filter.featured = featured === 'true';
  if (status) filter.status = status as string;

  try {
    const list = await db.apps.find(filter);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/apps/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const item = await db.apps.findOne({ slug });
    if (!item) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    // Record visual view count log asynchronously
    db.analytics.recordView(slug).catch(err => console.error('Error tracking view:', err));
    res.json(item);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/apps', adminAuth, async (req: Request, res: Response) => {
  try {
    const appData = req.body;
    if (!appData.name || !appData.slug) {
      return res.status(400).json({ message: 'Name and unique slug are required.' });
    }
    const created = await db.apps.create(appData);
    generateSitemap().catch(err => console.error('Sitemap regeneration failed:', err));
    res.status(201).json(created);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/apps/:slug', adminAuth, async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const updated = await db.apps.update(slug, req.body);
    if (!updated) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    generateSitemap().catch(err => console.error('Sitemap regeneration failed:', err));
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/apps/:slug', adminAuth, async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const deleted = await db.apps.delete(slug);
    if (!deleted) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    generateSitemap().catch(err => console.error('Sitemap regeneration failed:', err));
    res.json({ message: 'Application deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// --- Category Endpoints ---
app.get('/api/categories', async (req: Request, res: Response) => {
  try {
    const list = await db.categories.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/categories', adminAuth, async (req: Request, res: Response) => {
  try {
    const cat = await db.categories.create(req.body);
    res.status(201).json(cat);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/categories/:slug', adminAuth, async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const updated = await db.categories.update(slug, req.body);
    if (!updated) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/categories/:slug', adminAuth, async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const deleted = await db.categories.delete(slug);
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json({ message: 'Category deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// --- Tag Endpoints ---
app.get('/api/tags', async (req: Request, res: Response) => {
  try {
    const list = await db.tags.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/tags', adminAuth, async (req: Request, res: Response) => {
  try {
    const tag = await db.tags.create(req.body);
    res.status(201).json(tag);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/tags/:slug', adminAuth, async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const deleted = await db.tags.delete(slug);
    if (!deleted) {
      return res.status(404).json({ message: 'Tag not found.' });
    }
    res.json({ message: 'Tag deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// --- Collections Endpoints ---
app.get('/api/collections', async (req: Request, res: Response) => {
  try {
    const list = await db.collections.find();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/collections/:slug', adminAuth, async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const updated = await db.collections.update(slug, req.body);
    if (!updated) {
      res.status(404).json({ message: 'Collection not found.' });
    } else {
      res.json(updated);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// --- Settings Endpoints ---
app.get('/api/settings', async (req: Request, res: Response) => {
  try {
    const settings = await db.settings.get();
    // Exclude passcode from public view
    const { adminPasscode, ...publicSettings } = settings;
    res.json(publicSettings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/settings', adminAuth, async (req: Request, res: Response) => {
  try {
    const updated = await db.settings.update(req.body);
    const { adminPasscode, ...publicSettings } = updated;
    generateSitemap().catch(err => console.error('Sitemap regeneration failed:', err));
    res.json(publicSettings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// --- Analytics Endpoints ---
app.get('/api/analytics', adminAuth, async (req: Request, res: Response) => {
  try {
    const metrics = await db.analytics.find();
    const apps = await db.apps.find();

    // Map apps to calculate views, clicks, CTR
    const results = metrics.map(m => {
      const app = apps.find(a => a.slug === m.appSlug);
      return {
        name: app ? app.name : m.appSlug,
        slug: m.appSlug,
        views: m.views,
        clicks: m.clicks,
        ctr: parseFloat(m.ctr.toFixed(2)),
        history: m.history
      };
    });

    // Calculate aggregated metrics
    const totalViews = results.reduce((sum, r) => sum + r.views, 0);
    const totalClicks = results.reduce((sum, r) => sum + r.clicks, 0);
    const averageCtr = totalViews > 0 ? parseFloat(((totalClicks / totalViews) * 100).toFixed(2)) : 0;

    // Sort to find top performing apps
    const topAppsByViews = [...results].sort((a, b) => b.views - a.views).slice(0, 5);
    const topAppsByClicks = [...results].sort((a, b) => b.clicks - a.clicks).slice(0, 5);

    res.json({
      totalViews,
      totalClicks,
      averageCtr,
      appsAnalytics: results,
      topAppsByViews,
      topAppsByClicks
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// --- APK Redirection Outbound Redirects ---
app.get('/go/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const item = await db.apps.findOne({ slug });
    if (!item) {
      return res.status(404).send('<h1>Application redirect target not found.</h1>');
    }
    // Record redirect click metrics
    await db.analytics.recordClick(slug);
    
    // Redirect user to the actual download URL
    res.redirect(item.downloadUrl || 'https://www.rummyskill.com');
  } catch (error) {
    console.error('Redirection error:', error);
    res.redirect('https://www.rummyskill.com');
  }
});

// Serve built frontend (single service)
const FRONTEND_DIST = path.join(__dirname, '..', '..', 'dist');
app.use(express.static(FRONTEND_DIST));
app.get('*', (req: Request, res: Response) => {
  if (!req.path.startsWith('/api/') && !req.path.startsWith('/go/') && !req.path.startsWith('/scrapperv2/') && !req.path.startsWith('/uploads/')) {
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  } else {
    res.status(404).json({ message: 'Not found' });
  }
});

// Start Express Application
connectDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Express microservice listening on http://localhost:${PORT}`);
    generateSitemap().catch(err => console.error('Sitemap regeneration failed:', err));
  });
});
