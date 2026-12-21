const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Le nom de l'entreprise est obligatoire"],
            trim: true
        },
        description: {
            type: String,
            maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères']
        },
        sector: {
            type: String,
            trim: true
        },
        location: {
            type: String,
            trim: true
        },
        website: {
            type: String,
            trim: true
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Le proprietaire est obligatoire'],
            unique: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);