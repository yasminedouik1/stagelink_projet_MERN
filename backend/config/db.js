const mongoose = require('mongoose');

async function connectDB(uri) {
    if (!uri) {
        throw new Error("L'URI MongoDB est manquant dans le fichier .env");
    }
    await mongoose.connect(uri);
    console.log('Connexion a MongoDB reussie !');
}

module.exports = connectDB;