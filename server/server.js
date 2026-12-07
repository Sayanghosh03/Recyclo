import app from './app.js';
import { connectDatabase } from './config/db.js';
import { port } from './config/env.js';
import seedCatalogue from './services/seedCatalogue.js';

try {
    const { connection } = await connectDatabase();
    console.log(`MongoDB connected to database ${connection.name}`);
    await seedCatalogue();
    app.listen(port, () => console.log(`Recyclo API listening on http://localhost:${port}`));
} catch (error) {
    const message = error.message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[MongoDB URI]');
    console.error('Could not initialize MongoDB:', message);
    console.error('Check MONGO_URI in server/.env and confirm the database is reachable.');
    process.exit(1);
}
