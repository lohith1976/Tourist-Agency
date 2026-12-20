import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, uploadsDir, serializePackage, parseJson } from './db.js';
import { DESTINATION_GALLERIES } from './galleries.js';
import { seedDatabase } from './seed.js';
import { signToken, optionalAuth, requireAuth, requireAdmin } from './auth.js';

seedDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const VALID_ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Itinerary Shared',
  'Converted',
  'Closed',
];

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'pack-your-bags-api' });
});

// ---------------- AUTH ----------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name?.trim() || !isValidEmail(email) || !phone?.trim() || !password || password.length < 6) {
    return res.status(400).json({ error: 'Please provide name, valid email, phone, and a password (min 6 chars).' });
  }
  const cleanEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), cleanEmail, phone.trim(), hash, 'customer');
  const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = signToken(user);
  res.status(201).json({ user, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (!userRow || !bcrypt.compareSync(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    phone: userRow.phone,
    role: userRow.role,
    created_at: userRow.created_at,
  };
  const token = signToken(user);
  res.json({ user, token });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = db
    .prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ user });
});

// ---------------- DESTINATIONS ----------------
app.get('/api/destinations', (req, res) => {
  const { region, featured, q } = req.query;
  let sql = `
    SELECT d.*,
      (SELECT COUNT(*) FROM packages p WHERE p.destination_id = d.id AND p.available = 1) as package_count,
      (SELECT MIN(p.price_per_adult) FROM packages p WHERE p.destination_id = d.id AND p.available = 1) as starting_price
    FROM destinations d
    WHERE 1=1
  `;
  const params = [];
  if (region && region !== 'all') {
    sql += ' AND d.region_type = ?';
    params.push(region);
  }
  if (featured === '1' || featured === 'true') {
    sql += ' AND d.featured = 1';
  }
  if (q) {
    sql += ' AND (LOWER(d.name) LIKE ? OR LOWER(d.country) LIKE ? OR LOWER(d.tagline) LIKE ?)';
    const like = `%${String(q).toLowerCase()}%`;
    params.push(like, like, like);
  }
  sql += ' ORDER BY d.featured DESC, d.name ASC';
  const rows = db.prepare(sql).all(...params);
  res.json({
    destinations: rows.map((r) => ({ ...r, featured: Boolean(r.featured) })),
  });
});

app.get('/api/destinations/:slug', (req, res) => {
  const dest = db.prepare('SELECT * FROM destinations WHERE slug = ?').get(req.params.slug);
  if (!dest) return res.status(404).json({ error: 'Destination not found.' });
  const pkgRows = db
    .prepare(`
      SELECT p.*, d.name as destination_name, d.slug as destination_slug, d.region_type, d.country
      FROM packages p
      JOIN destinations d ON d.id = p.destination_id
      WHERE p.destination_id = ?
      ORDER BY p.featured DESC, p.price_per_adult ASC
    `)
    .all(dest.id);
  const parsedGallery = parseJson(dest.gallery_json, []);
  const gallery = parsedGallery.length > 0 ? parsedGallery : (DESTINATION_GALLERIES[dest.slug] || [dest.image_url]);
  res.json({
    destination: { ...dest, featured: Boolean(dest.featured), gallery },
    packages: pkgRows.map(serializePackage),
  });
});

// ---------------- PACKAGES ----------------
app.get('/api/packages', (req, res) => {
  const {
    q,
    destination,
    region,
    tour_mode,
    tier,
    flight_included,
    departure_city,
    theme,
    tag,
    min_price,
    max_price,
    min_nights,
    max_nights,
    featured,
    include_unavailable,
    sort = 'popular',
  } = req.query;

  let sql = `
    SELECT p.*, d.name as destination_name, d.slug as destination_slug, d.region_type, d.country
    FROM packages p
    JOIN destinations d ON d.id = p.destination_id
    WHERE 1=1
  `;
  const params = [];

  if (include_unavailable !== '1') sql += ' AND p.available = 1';
  if (destination && destination !== 'all') {
    sql += ' AND d.slug = ?';
    params.push(destination);
  }
  if (region && region !== 'all') {
    sql += ' AND d.region_type = ?';
    params.push(region);
  }
  if (tour_mode && tour_mode !== 'all') {
    sql += ' AND p.tour_mode = ?';
    params.push(tour_mode);
  }
  if (tier && tier !== 'all') {
    sql += ' AND p.tier = ?';
    params.push(tier);
  }
  if (flight_included === '1' || flight_included === '0') {
    sql += ' AND p.flight_included = ?';
    params.push(Number(flight_included));
  }
  if (featured === '1' || featured === 'true') {
    sql += ' AND p.featured = 1';
  }
  if (min_price) {
    sql += ' AND p.price_per_adult >= ?';
    params.push(Number(min_price));
  }
  if (max_price) {
    sql += ' AND p.price_per_adult <= ?';
    params.push(Number(max_price));
  }
  if (min_nights) {
    sql += ' AND p.duration_nights >= ?';
    params.push(Number(min_nights));
  }
  if (max_nights) {
    sql += ' AND p.duration_nights <= ?';
    params.push(Number(max_nights));
  }
  if (q) {
    sql += ' AND (LOWER(p.title) LIKE ? OR LOWER(d.name) LIKE ? OR LOWER(d.country) LIKE ? OR LOWER(p.cities_breakdown_json) LIKE ?)';
    const like = `%${String(q).toLowerCase()}%`;
    params.push(like, like, like, like);
  }

  let rows = db.prepare(sql).all(...params).map(serializePackage);

  if (departure_city && departure_city !== 'all') {
    rows = rows.filter((p) => p.departure_cities.includes(departure_city));
  }
  if (theme && theme !== 'all') {
    rows = rows.filter((p) => p.themes.includes(theme));
  }
  if (tag && tag !== 'all') {
    rows = rows.filter((p) => p.tags.includes(tag));
  }

  if (sort === 'price_asc') rows.sort((a, b) => a.price_per_adult - b.price_per_adult);
  else if (sort === 'price_desc') rows.sort((a, b) => b.price_per_adult - a.price_per_adult);
  else if (sort === 'duration_asc') rows.sort((a, b) => a.duration_nights - b.duration_nights);
  else if (sort === 'duration_desc') rows.sort((a, b) => b.duration_nights - a.duration_nights);
  else rows.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.review_count - a.review_count);

  res.json({ packages: rows, total: rows.length });
});

app.get('/api/packages/:slug', (req, res) => {
  const row = db
    .prepare(`
      SELECT p.*, d.name as destination_name, d.slug as destination_slug, d.region_type, d.country, d.visa_info
      FROM packages p
      JOIN destinations d ON d.id = p.destination_id
      WHERE p.slug = ?
    `)
    .get(req.params.slug);
  if (!row) return res.status(404).json({ error: 'Package not found.' });
  res.json({ package: { ...serializePackage(row), visa_info: row.visa_info } });
});

// ---------------- ENQUIRIES, CALLBACKS & ITINERARY REQUESTS ----------------
app.post('/api/enquiries', optionalAuth, (req, res) => {
  const {
    type = 'callback',
    package_id = null,
    destination_name = '',
    name,
    email = '',
    phone,
    preferred_callback_time = '',
    travel_date = '',
    duration_nights = 0,
    travellers_count = '',
    travel_type = '',
    budget_range = '',
    itinerary_mode = '',
    document_name = '',
    document_base64 = '',
    message = '',
    escalation_level = '',
    query_category = '',
  } = req.body || {};

  if (!['callback', 'travel_enquiry', 'itinerary_check', 'contact', 'escalation'].includes(type)) {
    return res.status(400).json({ error: 'Invalid enquiry type.' });
  }
  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'Please provide your full name and phone number.' });
  }
  if (type !== 'callback' && email?.trim() && !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (type !== 'callback' && !email?.trim()) {
    return res.status(400).json({ error: 'Please provide your email address.' });
  }
  if (email?.trim() && !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const enquiry_ref = `PYB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  let savedDocName = '';
  let savedDocPath = '';
  if (document_name && document_base64) {
    const safeName = path.basename(String(document_name)).replace(/[^a-zA-Z0-9._-]/g, '_');
    const rawBase64 = String(document_base64).includes(',')
      ? String(document_base64).split(',')[1]
      : String(document_base64);
    const buffer = Buffer.from(rawBase64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Uploaded itinerary document must be under 5 MB.' });
    }
    const fileName = `${enquiry_ref}-${safeName}`;
    fs.writeFileSync(path.join(uploadsDir, fileName), buffer);
    savedDocName = safeName;
    savedDocPath = fileName;
  }

  const result = db
    .prepare(`
      INSERT INTO enquiries (
        enquiry_ref, user_id, type, package_id, destination_name, name, email, phone,
        preferred_callback_time, travel_date, duration_nights, travellers_count,
        travel_type, budget_range, itinerary_mode, document_name, document_path,
        message, escalation_level, query_category, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
    `)
    .run(
      enquiry_ref,
      req.user ? req.user.id : null,
      type,
      package_id ? Number(package_id) : null,
      String(destination_name || '').trim(),
      name.trim(),
      String(email || '').trim().toLowerCase(),
      phone.trim(),
      String(preferred_callback_time || '').trim(),
      String(travel_date || '').trim(),
      Number(duration_nights || 0),
      String(travellers_count || '').trim(),
      String(travel_type || '').trim(),
      String(budget_range || '').trim(),
      String(itinerary_mode || '').trim(),
      savedDocName,
      savedDocPath,
      String(message || '').trim(),
      String(escalation_level || '').trim(),
      String(query_category || '').trim()
    );

  const enquiry = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ enquiry });
});

app.get('/api/enquiries/my', requireAuth, (req, res) => {
  const rows = db
    .prepare(`
      SELECT e.*, p.title as package_title, p.slug as package_slug
      FROM enquiries e
      LEFT JOIN packages p ON p.id = e.package_id
      WHERE e.user_id = ? OR (e.email != '' AND LOWER(e.email) = ?)
      ORDER BY e.created_at DESC
    `)
    .all(req.user.id, req.user.email.toLowerCase());
  res.json({ enquiries: rows });
});

app.get('/api/enquiries/lookup/:ref', (req, res) => {
  const row = db
    .prepare(`
      SELECT e.enquiry_ref, e.type, e.destination_name, e.travel_date, e.travellers_count,
             e.preferred_callback_time, e.status, e.custom_suggestions, e.created_at,
             p.title as package_title
      FROM enquiries e
      LEFT JOIN packages p ON p.id = e.package_id
      WHERE UPPER(e.enquiry_ref) = UPPER(?)
    `)
    .get(req.params.ref.trim());
  if (!row) return res.status(404).json({ error: 'Enquiry reference not found.' });
  res.json({ enquiry: row });
});

app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const clean = email.trim().toLowerCase();
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(clean);
  res.status(201).json({ message: 'Subscribed to Pack Your Bags travel dispatches!', email: clean });
});

// ---------------- ADMIN ENDPOINTS ----------------
app.get('/api/admin/stats', requireAuth, requireAdmin, (_req, res) => {
  const destinations = db.prepare('SELECT COUNT(*) as c FROM destinations').get().c;
  const packages = db.prepare('SELECT COUNT(*) as c FROM packages').get().c;
  const totalEnquiries = db.prepare('SELECT COUNT(*) as c FROM enquiries').get().c;
  const newEnquiries = db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'").get().c;
  const pendingCallbacks = db
    .prepare("SELECT COUNT(*) as c FROM enquiries WHERE type = 'callback' AND status IN ('New', 'Follow-up Required')")
    .get().c;
  const itineraryRequests = db
    .prepare("SELECT COUNT(*) as c FROM enquiries WHERE type = 'itinerary_check'")
    .get().c;
  const followupsDue = db
    .prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'Follow-up Required'")
    .get().c;
  const convertedLeads = db
    .prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'Converted'")
    .get().c;
  const customersCount = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get().c;

  const statusDistribution = db
    .prepare('SELECT status, COUNT(*) as count FROM enquiries GROUP BY status')
    .all();

  const typeDistribution = db
    .prepare('SELECT type, COUNT(*) as count FROM enquiries GROUP BY type')
    .all();

  const monthlyTrends = db
    .prepare(`
      SELECT substr(created_at, 1, 7) as month, COUNT(*) as count
      FROM enquiries
      GROUP BY substr(created_at, 1, 7)
      ORDER BY month ASC
      LIMIT 6
    `)
    .all();

  const popularDestinations = db
    .prepare(`
      SELECT d.id, d.name, d.slug, d.country, d.image_url,
             COUNT(e.id) as enquiry_count
      FROM destinations d
      LEFT JOIN enquiries e ON LOWER(e.destination_name) = LOWER(d.name)
      GROUP BY d.id
      ORDER BY enquiry_count DESC, d.featured DESC, d.name ASC
      LIMIT 5
    `)
    .all();

  res.json({
    destinations,
    packages,
    totalEnquiries,
    newEnquiries,
    pendingCallbacks,
    itineraryRequests,
    followupsDue,
    convertedLeads,
    customersCount,
    statusDistribution,
    typeDistribution,
    monthlyTrends,
    popularDestinations,
  });
});

app.post('/api/admin/destinations', requireAuth, requireAdmin, (req, res) => {
  const { name, region_type, sub_region, country, tagline, description, best_time, currency, visa_info, image_url, featured } =
    req.body || {};
  if (!name?.trim() || !region_type || !country?.trim() || !tagline?.trim() || !description?.trim() || !image_url?.trim()) {
    return res.status(400).json({ error: 'Missing required destination fields.' });
  }
  const slug = slugify(name);
  const existing = db.prepare('SELECT id FROM destinations WHERE slug = ?').get(slug);
  if (existing) return res.status(409).json({ error: 'A destination with this name already exists.' });

  const result = db
    .prepare(`
      INSERT INTO destinations (slug, name, region_type, sub_region, country, tagline, description, best_time, currency, visa_info, image_url, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      name.trim(),
      region_type,
      sub_region?.trim() || (region_type === 'international' ? 'International' : 'North India'),
      country.trim(),
      tagline.trim(),
      description.trim(),
      best_time?.trim() || 'Year-round',
      currency?.trim() || 'INR',
      visa_info?.trim() || '',
      image_url.trim(),
      featured ? 1 : 0
    );
  const created = db.prepare('SELECT * FROM destinations WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ destination: { ...created, featured: Boolean(created.featured) } });
});

app.delete('/api/admin/destinations/:id', requireAuth, requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM destinations WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Destination not found.' });
  res.json({ deleted: true });
});

app.post('/api/admin/packages', requireAuth, requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.title?.trim() || !b.destination_id || !b.duration_nights || !b.price_per_adult) {
    return res.status(400).json({ error: 'Title, destination, duration nights, and price are required.' });
  }
  const baseSlug = slugify(b.title);
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  const durationNights = Number(b.duration_nights);
  const durationDays = Number(b.duration_days || durationNights + 1);
  const price = Number(b.price_per_adult);
  const mrp = Number(b.mrp_per_adult || Math.round(price * 1.15));

  const resInsert = db
    .prepare(`
      INSERT INTO packages (
        slug, destination_id, title, duration_nights, duration_days, tour_mode, tier,
        price_per_adult, mrp_per_adult, flight_included, visa_included, meals_included,
        sightseeing_included, transfer_included, tour_manager_included,
        departure_cities_json, cities_breakdown_json, themes_json, tags_json,
        highlights_json, itinerary_json, inclusions_json, exclusions_json,
        activities_json, dates_json, gallery_json, featured, available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      Number(b.destination_id),
      b.title.trim(),
      durationNights,
      durationDays,
      b.tour_mode || 'Group Tour',
      b.tier || 'Value',
      price,
      mrp,
      b.flight_included !== undefined ? (b.flight_included ? 1 : 0) : 1,
      b.visa_included ? 1 : 0,
      b.meals_included !== undefined ? (b.meals_included ? 1 : 0) : 1,
      1,
      1,
      b.tour_manager_included ? 1 : 0,
      JSON.stringify(b.departure_cities || ['Mumbai', 'Delhi', 'Joining Direct']),
      JSON.stringify(b.cities_breakdown || ['City Centre']),
      JSON.stringify(b.themes || ['Family']),
      JSON.stringify(b.tags || ['Recommended']),
      JSON.stringify(b.highlights || ['Curated guided sightseeing', 'Comfortable hotel stays']),
      JSON.stringify(
        b.itinerary?.length
          ? b.itinerary
          : [{ day: 1, title: 'Arrival & Welcome', transfer: 'Private Transfer', hotel: '4-Star Hotel', meal: 'Dinner', description: 'Arrive and check into your hotel.' }]
      ),
      JSON.stringify(b.inclusions || ['Hotel accommodation', 'Daily breakfast', 'Airport transfers']),
      JSON.stringify(b.exclusions || ['Personal expenses']),
      JSON.stringify([]),
      JSON.stringify([]),
      JSON.stringify(
        b.gallery?.length
          ? b.gallery
          : ['https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80']
      ),
      b.featured ? 1 : 0,
      b.available !== undefined ? (b.available ? 1 : 0) : 1
    );

  const created = db
    .prepare(`
      SELECT p.*, d.name as destination_name, d.slug as destination_slug, d.region_type, d.country
      FROM packages p JOIN destinations d ON d.id = p.destination_id
      WHERE p.id = ?
    `)
    .get(resInsert.lastInsertRowid);
  res.status(201).json({ package: serializePackage(created) });
});

app.put('/api/admin/packages/:id', requireAuth, requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM packages WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Package not found.' });
  const b = req.body || {};
  db.prepare(`
    UPDATE packages
    SET title = ?, destination_id = ?, duration_nights = ?, duration_days = ?, tour_mode = ?, tier = ?,
        price_per_adult = ?, mrp_per_adult = ?, flight_included = ?, available = ?, featured = ?
    WHERE id = ?
  `).run(
    b.title?.trim() || existing.title,
    b.destination_id ? Number(b.destination_id) : existing.destination_id,
    b.duration_nights ? Number(b.duration_nights) : existing.duration_nights,
    b.duration_days ? Number(b.duration_days) : existing.duration_days,
    b.tour_mode || existing.tour_mode,
    b.tier || existing.tier,
    b.price_per_adult !== undefined ? Number(b.price_per_adult) : existing.price_per_adult,
    b.mrp_per_adult !== undefined ? Number(b.mrp_per_adult) : existing.mrp_per_adult,
    b.flight_included !== undefined ? (b.flight_included ? 1 : 0) : existing.flight_included,
    b.available !== undefined ? (b.available ? 1 : 0) : existing.available,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    req.params.id
  );
  const updated = db
    .prepare(`
      SELECT p.*, d.name as destination_name, d.slug as destination_slug, d.region_type, d.country
      FROM packages p JOIN destinations d ON d.id = p.destination_id
      WHERE p.id = ?
    `)
    .get(req.params.id);
  res.json({ package: serializePackage(updated) });
});

app.delete('/api/admin/packages/:id', requireAuth, requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM packages WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Package not found.' });
  res.json({ deleted: true });
});

app.get('/api/admin/enquiries', requireAuth, requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT e.*, p.title as package_title
      FROM enquiries e
      LEFT JOIN packages p ON p.id = e.package_id
      ORDER BY e.created_at DESC
    `)
    .all();
  res.json({ enquiries: rows });
});

app.patch('/api/admin/enquiries/:id', requireAuth, requireAdmin, (req, res) => {
  const { status, admin_notes, assigned_to, custom_suggestions } = req.body || {};
  const existing = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });

  const nextStatus = status && VALID_ENQUIRY_STATUSES.includes(status) ? status : existing.status;
  const nextNotes = admin_notes !== undefined ? String(admin_notes) : existing.admin_notes;
  const nextAssigned = assigned_to !== undefined ? String(assigned_to) : existing.assigned_to;
  const nextSuggestions =
    custom_suggestions !== undefined ? String(custom_suggestions) : existing.custom_suggestions;

  db.prepare(`
    UPDATE enquiries
    SET status = ?, admin_notes = ?, assigned_to = ?, custom_suggestions = ?
    WHERE id = ?
  `).run(nextStatus, nextNotes, nextAssigned, nextSuggestions, req.params.id);

  const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(req.params.id);
  res.json({ enquiry: updated });
});

app.get('/api/admin/enquiries/:id/document', requireAuth, requireAdmin, (req, res) => {
  const row = db.prepare('SELECT document_name, document_path FROM enquiries WHERE id = ?').get(req.params.id);
  if (!row || !row.document_path) return res.status(404).json({ error: 'Document not found.' });
  const fullPath = path.join(uploadsDir, path.basename(row.document_path));
  if (!fs.existsSync(fullPath)) return res.status(404).json({ error: 'File no longer exists on server.' });
  res.download(fullPath, row.document_name || 'itinerary-document');
});

// Serve built frontend in local production
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');
if (!process.env.VERCEL) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'), (err) => {
      if (err) res.status(404).json({ error: 'Not found' });
    });
  });

  app.listen(PORT, () => {
    console.log(`Pack Your Bags API running on http://localhost:${PORT}`);
  });
}

export default app;
