const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer ')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                return res.status(401).json({ message: 'Non autorise, utilisateur introuvable' });
            }
            return next();
        } catch (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Votre session a expire, veuillez vous reconnecter' });
            }
            return res.status(401).json({ message: 'Non autorise ou token invalide' });
        }
    }

    return res.status(401).json({ message: 'Non autorise, aucun token fourni' });
};

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }
    return res.status(403).json({ message: 'Acces refuse : droits administrateur requis' });
};

const studentOnly = (req, res, next) => {
    if (req.user && req.user.role === 'student') {
        return next();
    }
    return res.status(403).json({ message: 'Acces refuse : reserve aux etudiants' });
};
const companyOnly = (req, res, next) => {
    if (req.user && req.user.role === 'company') {
        return next();
    }
    return res.status(403).json({ message: 'Acces refuse : reserve aux entreprises' });
};
const companyOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'company' || req.user.role === 'admin')) {
        return next();
    }
    return res.status(403).json({ message: 'Acces refuse : reserve aux entreprises' });
};

module.exports = { protect, adminOnly, studentOnly, companyOnly, companyOrAdmin };