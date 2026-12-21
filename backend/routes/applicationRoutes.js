const express = require('express');
const router = express.Router();

const {
    applyToOffer,
    getMyApplications,
    getOfferApplications,
    updateApplicationStatus,
    deleteApplication
} = require('../controllers/applicationController');

const { protect, studentOnly } = require('../middleware/authMiddleware');

router.get('/my', protect, studentOnly, getMyApplications);
router.get('/offer/:offerId', protect, getOfferApplications);

router.post('/:offerId', protect, studentOnly, applyToOffer);
router.put('/:id/status', protect, updateApplicationStatus);
router.delete('/:id', protect, studentOnly, deleteApplication);

module.exports = router;