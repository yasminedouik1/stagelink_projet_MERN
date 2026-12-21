const Company = require('../models/companyModel');
const InternshipOffer = require('../models/offerModel');
// POST /api/companies 
const createCompany = async (req, res) => {
    try {
        const { name, description, sector, location, website } = req.body;

        if (!name) {
            return res.status(400).json({ message: "Le nom de l'entreprise est obligatoire" });
        }

        const exists = await Company.findOne({ owner: req.user._id });
        if (exists) {
            return res.status(400).json({ message: 'Vous avez deja une entreprise' });
        }

        const company = await Company.create({
            name,
            description,
            sector,
            location,
            website,
            owner: req.user._id
        });

        const populated = await company.populate('owner', 'name email');
        res.status(201).json(populated);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: err.message });
    }
};

// GET /api/companies
const getAllCompanies = async (req, res) => {
    try {
        const companies = await Company.find().populate('owner', 'name email');
        res.status(200).json(companies);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/companies/my-company 
const getMyCompany = async (req, res) => {
    try {
        const company = await Company.findOne({ owner: req.user._id });
        if (!company) {
            return res.status(404).json({ message: 'Aucune entreprise, veuillez la creer' });
        }
        res.status(200).json(company);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/companies/:id (public)
const getCompanyById = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id).populate('owner', 'name email');
        if (!company) {
            return res.status(404).json({ message: 'Entreprise non trouvee' });
        }
        res.status(200).json(company);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

// PUT /api/companies/:id (proprietaire ou admin)
const updateCompany = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({ message: 'Entreprise non trouvee' });
        }

        if (company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Action interdite : vous n'etes pas le proprietaire" });
        }

        company.name = req.body.name || company.name;
        company.description = req.body.description || company.description;
        company.sector = req.body.sector || company.sector;
        company.location = req.body.location || company.location;
        company.website = req.body.website || company.website;

        const updated = await company.save();
        const populated = await updated.populate('owner', 'name email');
        res.status(200).json(populated);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/companies/:id (proprietaire ou admin)
const deleteCompany = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({ message: 'Entreprise non trouvee' });
        }

        if (company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Action interdite : vous n'etes pas le proprietaire" });
        }
        const offer = await InternshipOffer.findOne({ company: req.params.id });
        if (offer) {
            return res.status(400).json({ message: 'Impossible de supprimer une entreprise ayant des offres publiees' });
        }
        await Company.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Entreprise supprimee avec succes', id: req.params.id });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};



module.exports = {
    createCompany,
    getAllCompanies,
    getMyCompany,
    getCompanyById,
    updateCompany,
    deleteCompany
};