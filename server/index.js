import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import api from './routes/api.js';
import Product from './models/Product.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/recyclo';

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', api);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, '../dist');
app.use(express.static(dist));
app.use((req, res, next) => { if (req.path.startsWith('/api/')) return next(); res.sendFile(path.join(dist, 'index.html')) });

app.use((error, req, res, next) => { console.error(error); if (res.headersSent) return next(error); res.status(error.status || 500).json({ message: error.message || 'Internal server error' }) });

async function seed() { const count = await Product.countDocuments(); if (count) return; await Product.insertMany([{ name: 'Recovered Copper', category: 'Copper', description: 'Sorted, clean and ready for use', price: 820, unit: 'kg', image: 'copper.webp', stock: 100 }, { name: 'Recycled Plastic (Pellets)', category: 'Plastic', description: 'Processed plastic for manufacturing', price: 62, unit: 'kg', image: 'plastic.webp', stock: 500 }, { name: 'Recovered Aluminium', category: 'Aluminium', description: 'Aluminium scrap, sorted by grade', price: 210, unit: 'kg', image: 'aluminium.webp', stock: 250 }, { name: 'Electronic Components', category: 'E-Waste', description: 'Selected boards and reusable parts', price: 78, unit: 'kg', image: 'electronics.webp', stock: 80 }]); }

try { await mongoose.connect(mongoUri); await seed(); app.listen(port, () => console.log(`Recyclo API listening on http://localhost:${port}`)); } catch (error) { console.error('MongoDB connection failed:', error.message); console.error('Set MONGO_URI in .env and ensure MongoDB is running.'); process.exit(1) }
