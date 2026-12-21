const Application = require('../models/applicationModel');
const InternshipOffer = require('../models/offerModel');
const Company = require('../models/companyModel');

// POST /api/applications/:offerId (student) : postuler
const applyToOffer = async (req, res) => {
    try {
        const offer = await InternshipOffer.findById(req.params.offerId);
        if (!offer) {
            return res.status(404).json({ message: 'Offre non trouvee' });
        }
        if (offer.status === 'closed') {
            return res.status(400).json({ message: 'Cette offre est fermee' });
        }
        if (offer.deadline && offer.deadline < new Date()) {
            return res.status(400).json({ message: 'La date limite est depassee' });
        }

        // Un etudiant ne peut postuler qu'une seule fois a la meme offre
        const exists = await Application.findOne({ student: req.user._id, offer: offer._id });
        if (exists) {
            return res.status(400).json({ message: 'Vous avez deja postule a cette offre' });
        }

        const application = await Application.create({
            student: req.user._id,
            offer: offer._id,
            coverLetter: req.body.coverLetter
        });

        // N <-> N : on ajoute l'etudiant dans le tableau applicants de l'offre
        offer.applicants.push(req.user._id);
        await offer.save();

        const populated = await application.populate('offer', 'title type location');
        res.status(201).json(populated);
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

// GET /api/applications/my (student) : mes candidatures
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ student: req.user._id })
            .populate({
                path: 'offer',
                select: 'title type location status',
                populate: { path: 'company', select: 'name' }
            })
            .sort({ createdAt: -1 });

        res.status(200).json(applications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/applications/offer/:offerId (entreprise proprietaire ou admin)
const getOfferApplications = async (req, res) => {
    try {
        const offer = await InternshipOffer.findById(req.params.offerId).populate('company');
        if (!offer) {
            return res.status(404).json({ message: 'Offre non trouvee' });
        }
        if (offer.company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Action interdite : cette offre n'est pas a vous" });
        }

        const applications = await Application.find({ offer: offer._id })
            .populate('student', 'name email');

        res.status(200).json(applications);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

// PUT /api/applications/:id/status (entreprise proprietaire ou admin) : accepter / refuser
const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Statut invalide' });
        }

        const application = await Application.findById(req.params.id).populate('offer');
        if (!application) {
            return res.status(404).json({ message: 'Candidature non trouvee' });
        }

        const company = await Company.findById(application.offer.company);
        if (company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Action interdite : cette offre n'est pas a vous" });
        }

        application.status = status;
        await application.save();

        res.status(200).json({ message: 'Statut modifie avec succes', application });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/applications/:id (student) : retirer ma candidature
const deleteApplication = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Candidature non trouvee' });
        }
        if (application.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Action interdite : ce n'est pas votre candidature" });
        }
        if (application.status !== 'pending' && application.status !== 'cancelled') {
            return res.status(400).json({ message: 'Impossible de retirer une candidature deja traitee' });
        }

        // On retire aussi l'etudiant du tableau applicants de l'offre
        const offer = await InternshipOffer.findById(application.offer);
        if (offer) {
            offer.applicants = offer.applicants.filter(
                (id) => id.toString() !== req.user._id.toString()
            );
            await offer.save();
        }

        await Application.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Candidature retiree avec succes', id: req.params.id });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    applyToOffer,
    getMyApplications,
    getOfferApplications,
    updateApplicationStatus,
    deleteApplication
};