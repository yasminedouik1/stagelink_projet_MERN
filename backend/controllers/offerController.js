const InternshipOffer = require('../models/offerModel');
const Company = require('../models/companyModel');
const Application = require('../models/applicationModel');
// POST /api/offers (company)
const createOffer = async (req, res) => {
    try {
        const { title, description, type, location, duration, skills, deadline } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: 'Titre et description obligatoires' });
        }

        // L'entreprise est retrouvee a partir du token (pas du body)
        const company = await Company.findOne({ owner: req.user._id });
        if (!company) {
            return res.status(400).json({ message: "Creez d'abord votre entreprise" });
        }

        const offer = await InternshipOffer.create({
            title,
            description,
            type,
            location,
            duration,
            skills,
            deadline,
            company: company._id
        });

        const populated = await offer.populate('company', 'name sector location');
        res.status(201).json(populated);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: err.message });
    }
};

// GET /api/offers?type=PFE&location=Sousse&search=react (public)
const getAllOffers = async (req, res) => {
    try {
        const { type, location, status, search } = req.query;

        const filter = {};
        if (type) filter.type = type;
        if (status) filter.status = status;
        if (location) filter.location = { $regex: location, $options: 'i' };
        if (search) filter.title = { $regex: search, $options: 'i' };

        const offers = await InternshipOffer.find(filter)
            .populate('company', 'name sector location')
            .sort({ createdAt: -1 });

        res.status(200).json(offers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/offers/my-offers (company)
const getMyOffers = async (req, res) => {
    try {
        const company = await Company.findOne({ owner: req.user._id });
        if (!company) {
            return res.status(404).json({ message: 'Aucune entreprise trouvee' });
        }

        const offers = await InternshipOffer.find({ company: company._id });
        res.status(200).json(offers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/offers/:id (public)
const getOfferById = async (req, res) => {
    try {
        const offer = await InternshipOffer.findById(req.params.id)
            .populate('company', 'name sector location website');

        if (!offer) {
            return res.status(404).json({ message: 'Offre non trouvee' });
        }
        res.status(200).json(offer);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

// PUT /api/offers/:id (entreprise proprietaire ou admin)
const updateOffer = async (req, res) => {
    try {
        const offer = await InternshipOffer.findById(req.params.id).populate('company');
        if (!offer) {
            return res.status(404).json({ message: 'Offre non trouvee' });
        }

        // offer.company est maintenant l'objet Company complet -> on lit son owner
        if (offer.company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Action interdite : cette offre n'est pas a vous" });
        }

        offer.title = req.body.title || offer.title;
        offer.description = req.body.description || offer.description;
        offer.type = req.body.type || offer.type;
        offer.location = req.body.location || offer.location;
        offer.duration = req.body.duration || offer.duration;
        offer.skills = req.body.skills || offer.skills;
        offer.deadline = req.body.deadline || offer.deadline;
        offer.status = req.body.status || offer.status;

        const updated = await offer.save();
        res.status(200).json(updated);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/offers/:id (entreprise proprietaire ou admin)
const deleteOffer = async (req, res) => {
    try {
        const offer = await InternshipOffer.findById(req.params.id).populate('company');
        if (!offer) {
            return res.status(404).json({ message: 'Offre non trouvee' });
        }

        if (offer.company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Action interdite : cette offre n'est pas a vous" });
        }
        await Application.updateMany(
            { offer: req.params.id },
            { status: 'cancelled' }
        );
        await InternshipOffer.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Offre supprimee avec succes', id: req.params.id });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    createOffer,
    getAllOffers,
    getMyOffers,
    getOfferById,
    updateOffer,
    deleteOffer
};