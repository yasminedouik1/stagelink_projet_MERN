const express = require('express');
const router = express.Router();

const {
    createOffer,
    getAllOffers,
    getMyOffers,
    getOfferById,
    updateOffer,
    deleteOffer
} = require('../controllers/offerController');

const { protect, companyOnly } = require('../middleware/authMiddleware');

router.get('/', getAllOffers);
router.get('/my-offers', protect, companyOnly, getMyOffers);
router.get('/:id', getOfferById);

router.post('/', protect, companyOnly, createOffer);
router.put('/:id', protect, updateOffer);
router.delete('/:id', protect, deleteOffer);

module.exports = router;