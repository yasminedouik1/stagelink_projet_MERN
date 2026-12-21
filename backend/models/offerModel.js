const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Le titre est obligatoire'],
            trim: true
        },
        description: {
            type: String,
            required: [true, 'La description est obligatoire']
        },
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Company',
            required: [true, "L'entreprise est obligatoire"]
        },
        type: {
            type: String,
            enum: {
                values: ['PFE', 'Perfectionnement', 'Initiation'],
                message: "{VALUE} n'est pas un type de stage autorise"
            },
            default: 'PFE'
        },
        location: {
            type: String,
            trim: true
        },
        duration: {
            type: String // ex: "4 mois"
        },
        skills: [
            {
                type: String,
                trim: true
            }
        ],
        deadline: {
            type: Date
        },
        status: {
            type: String,
            enum: {
                values: ['open', 'closed'],
                message: "{VALUE} n'est pas un statut autorise"
            },
            default: 'open'
        },
        applicants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model('InternshipOffer', offerSchema);