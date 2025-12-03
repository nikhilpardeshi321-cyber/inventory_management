const express = require('express');

const adminController = require('../controller/admin/admin');

const router = express.Router();

// ADMIN AUTH ROUTES
router.post('/login', adminController.login);
router.post('/create', adminController.createAdmin);


module.exports = router;


