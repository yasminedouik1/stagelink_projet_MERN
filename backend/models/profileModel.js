const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "L'utilisateur est obligatoire"],
            unique: true
        },
        bio: {
            type: String,
            maxlength: [500, 'La bio ne peut pas dépasser 500 caractères']
        },
        phone: {
            type: String,
            match: [/^\d{8}$/, 'Numéro de 8 chiffres requis']
        },
        university: {
            type: String,
            trim: true
        },
        level: {
            type: String,
            enum: {
                values: ['Licence', 'Master', 'Ingenieur', 'Autre'],
                message: "{VALUE} n'est pas un niveau autorise"
            }
        },
        skills: [
            {
                type: String,
                trim: true
            }
        ],
        cvUrl: {
            type: String
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);