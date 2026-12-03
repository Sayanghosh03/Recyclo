import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { clientOrigin } from './config/env.js';
import handleError from './middleware/errorMiddleware.js';
import api from './routes/api.js';

const app = express();
const dist = fileURLToPath(new URL('../client/dist/', import.meta.url));
const index = fileURLToPath(new URL('../client/dist/index.html', import.meta.url));

app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', api);
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use(express.static(dist));
app.get(/.*/, (req, res) => res.sendFile(index));
app.use(handleError);

export default app;
