const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "L'etudiant est obligatoire"]
        },
        offer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'InternshipOffer',
            required: [true, "L'offre est obligatoire"]
        },
        coverLetter: {
            type: String,
            maxlength: [2000, 'La lettre ne peut pas dépasser 2000 caractères']
        },
        status: {
            type: String,
            enum: {
                values: ['pending', 'accepted', 'rejected', 'cancelled'],
                message: "{VALUE} n'est pas un statut autorise"
            },
            default: 'pending'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);