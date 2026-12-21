const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', projet: 'StageLink' });
});

// Montage des routeurs
app.use('/api/profiles', profileRoutes);
app.use('/api/users', userRoutes);

(async () => {
    try {
        await connectDB(process.env.MONGODB_URI);
        app.listen(PORT, () => {
            console.log(`Serveur StageLink sur http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Erreur de demarrage :', err.message);
        process.exit(1);
    }
})();