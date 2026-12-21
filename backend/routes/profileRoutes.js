const express = require('express');
const router = express.Router();

const {
    getMyProfile,
    saveMyProfile,
    getProfileByUserId
} = require('../controllers/profileController');

const { protect, studentOnly } = require('../middleware/authMiddleware');

router.get('/me', protect, studentOnly, getMyProfile);
router.put('/me', protect, studentOnly, saveMyProfile);
router.get('/:userId', protect, getProfileByUserId);

module.exports = router;