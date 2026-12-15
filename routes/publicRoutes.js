const express = require('express');
const controller = require('../controllers/publicController');
const ensureDatabase = require('../middleware/ensureDatabase');
const router = express.Router();

router.get('/courses', controller.courses);
router.post('/submit', express.json({ limit: '700kb' }), ensureDatabase, controller.submit);
router.post('/status', express.json({ limit: '700kb' }), ensureDatabase, controller.status);

module.exports = router;
