const express = require('express');
const router = express.Router();

const {
    createCompany,
    getAllCompanies,
    getMyCompany,
    getCompanyById,
    updateCompany,
    deleteCompany
} = require('../controllers/companyController');

const { protect, companyOnly } = require('../middleware/authMiddleware');

router.get('/', getAllCompanies);
router.get('/my-company', protect, companyOnly, getMyCompany);
router.get('/:id', getCompanyById);

router.post('/', protect, companyOnly, createCompany);
router.put('/:id', protect, updateCompany);
router.delete('/:id', protect, deleteCompany);

module.exports = router;