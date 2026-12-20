import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isVercel = Boolean(process.env.VERCEL);
const dataDir = isVercel ? '/tmp/pyb-data' : path.join(__dirname, 'data');
export const uploadsDir = isVercel ? '/tmp/pyb-uploads' : path.join(__dirname, 'uploads');

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const dbPath = path.join(dataDir, 'aurelia.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS destinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    region_type TEXT NOT NULL CHECK (region_type IN ('international', 'domestic')),
    sub_region TEXT NOT NULL DEFAULT 'South India',
    country TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    best_time TEXT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    visa_info TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL,
    gallery_json TEXT NOT NULL DEFAULT '[]',
    featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    duration_nights INTEGER NOT NULL,
    duration_days INTEGER NOT NULL,
    tour_mode TEXT NOT NULL CHECK (tour_mode IN ('Group Tour', 'Customized Tour')),
    tier TEXT NOT NULL CHECK (tier IN ('Standard', 'Value', 'Premium')),
    price_per_adult INTEGER NOT NULL,
    mrp_per_adult INTEGER NOT NULL,
    flight_included INTEGER NOT NULL DEFAULT 1,
    visa_included INTEGER NOT NULL DEFAULT 0,
    meals_included INTEGER NOT NULL DEFAULT 1,
    sightseeing_included INTEGER NOT NULL DEFAULT 1,
    transfer_included INTEGER NOT NULL DEFAULT 1,
    tour_manager_included INTEGER NOT NULL DEFAULT 0,
    departure_cities_json TEXT NOT NULL DEFAULT '[]',
    cities_breakdown_json TEXT NOT NULL DEFAULT '[]',
    themes_json TEXT NOT NULL DEFAULT '[]',
    tags_json TEXT NOT NULL DEFAULT '[]',
    highlights_json TEXT NOT NULL DEFAULT '[]',
    itinerary_json TEXT NOT NULL DEFAULT '[]',
    inclusions_json TEXT NOT NULL DEFAULT '[]',
    exclusions_json TEXT NOT NULL DEFAULT '[]',
    activities_json TEXT NOT NULL DEFAULT '[]',
    dates_json TEXT NOT NULL DEFAULT '[]',
    gallery_json TEXT NOT NULL DEFAULT '[]',
    rating REAL NOT NULL DEFAULT 4.5,
    review_count INTEGER NOT NULL DEFAULT 120,
    featured INTEGER NOT NULL DEFAULT 0,
    available INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_ref TEXT NOT NULL UNIQUE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    type TEXT NOT NULL DEFAULT 'callback' CHECK (type IN ('callback', 'travel_enquiry', 'itinerary_check', 'contact', 'escalation')),
    package_id INTEGER REFERENCES packages(id) ON DELETE SET NULL,
    destination_name TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL,
    preferred_callback_time TEXT NOT NULL DEFAULT '',
    travel_date TEXT NOT NULL DEFAULT '',
    duration_nights INTEGER NOT NULL DEFAULT 0,
    travellers_count TEXT NOT NULL DEFAULT '',
    travel_type TEXT NOT NULL DEFAULT '',
    budget_range TEXT NOT NULL DEFAULT '',
    itinerary_mode TEXT NOT NULL DEFAULT '',
    document_name TEXT NOT NULL DEFAULT '',
    document_path TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    escalation_level TEXT NOT NULL DEFAULT '',
    query_category TEXT NOT NULL DEFAULT '',
    assigned_to TEXT NOT NULL DEFAULT '',
    custom_suggestions TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Follow-up Required', 'Itinerary Shared', 'Converted', 'Closed')),
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

try {
  db.exec("ALTER TABLE destinations ADD COLUMN gallery_json TEXT NOT NULL DEFAULT '[]'");
} catch {
  // Column already exists
}

export function parseJson(str, fallback = []) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function serializePackage(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    destination_id: row.destination_id,
    destination_name: row.destination_name ?? undefined,
    destination_slug: row.destination_slug ?? undefined,
    region_type: row.region_type ?? undefined,
    country: row.country ?? undefined,
    title: row.title,
    duration_nights: row.duration_nights,
    duration_days: row.duration_days,
    tour_mode: row.tour_mode,
    tier: row.tier,
    price_per_adult: row.price_per_adult,
    mrp_per_adult: row.mrp_per_adult,
    discount_percent:
      row.mrp_per_adult > row.price_per_adult
        ? Math.round(((row.mrp_per_adult - row.price_per_adult) / row.mrp_per_adult) * 100)
        : 0,
    flight_included: Boolean(row.flight_included),
    visa_included: Boolean(row.visa_included),
    meals_included: Boolean(row.meals_included),
    sightseeing_included: Boolean(row.sightseeing_included),
    transfer_included: Boolean(row.transfer_included),
    tour_manager_included: Boolean(row.tour_manager_included),
    departure_cities: parseJson(row.departure_cities_json, []),
    cities_breakdown: parseJson(row.cities_breakdown_json, []),
    themes: parseJson(row.themes_json, []),
    tags: parseJson(row.tags_json, []),
    highlights: parseJson(row.highlights_json, []),
    itinerary: parseJson(row.itinerary_json, []),
    inclusions: parseJson(row.inclusions_json, []),
    exclusions: parseJson(row.exclusions_json, []),
    activities: parseJson(row.activities_json, []),
    dates: parseJson(row.dates_json, []),
    gallery: parseJson(row.gallery_json, []),
    rating: row.rating,
    review_count: row.review_count,
    featured: Boolean(row.featured),
    available: Boolean(row.available),
    created_at: row.created_at,
  };
}
