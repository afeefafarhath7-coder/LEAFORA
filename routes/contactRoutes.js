const express = require('express');
const router = express.Router();

const contactController = require('../controllers/contactController');

const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, contactController.getContactPage);

module.exports = router;