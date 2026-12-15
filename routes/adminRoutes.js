const express = require('express');
const controller = require('../controllers/adminController');
const courseController = require('../controllers/courseController');
const adminAuth = require('../middleware/adminAuth');
const ensureDatabase = require('../middleware/ensureDatabase');
const sessionController = require('../controllers/adminSessionController');
const router = express.Router();
const parseAdminJson = express.json({ limit: '700kb' });

router.post('/login', parseAdminJson, sessionController.login);
router.post('/logout', sessionController.logout);
router.get('/session', adminAuth, sessionController.session);
router.use(adminAuth);
router.use(parseAdminJson);
router.use(ensureDatabase);
router.get('/', controller.list);
router.post('/bulk', controller.bulk);
router.get('/courses', courseController.list);
router.post('/courses', courseController.create);
router.put('/courses/:id', courseController.update);
router.delete('/courses/:id', courseController.remove);
router.get('/:id', controller.get);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
