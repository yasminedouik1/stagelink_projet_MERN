const Profile = require('../models/profileModel');

// GET /api/profiles/me : mon profil
const getMyProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.user._id })
            .populate('user', 'name email role');

        if (!profile) {
            return res.status(404).json({ message: 'Profil non trouve, veuillez le creer' });
        }
        res.status(200).json(profile);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PUT /api/profiles/me : creer OU modifier mon profil
const saveMyProfile = async (req, res) => {
    try {
        const { bio, phone, university, level, skills, cvUrl } = req.body;

        let profile = await Profile.findOne({ user: req.user._id });

        // S'il n'existe pas encore, on le cree 
        if (!profile) {
            profile = new Profile({ user: req.user._id });
        }

        profile.bio = bio || profile.bio;
        profile.phone = phone || profile.phone;
        profile.university = university || profile.university;
        profile.level = level || profile.level;
        profile.skills = skills || profile.skills;
        profile.cvUrl = cvUrl || profile.cvUrl;

        const saved = await profile.save();
        const populated = await saved.populate('user', 'name email role');

        res.status(200).json(populated);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: err.message });
    }
};

// GET /api/profiles/:userId : voir le profil d'un etudiant
const getProfileByUserId = async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.params.userId })
            .populate('user', 'name email role');

        if (!profile) {
            return res.status(404).json({ message: 'Profil non trouve' });
        }
        res.status(200).json(profile);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getMyProfile, saveMyProfile, getProfileByUserId };