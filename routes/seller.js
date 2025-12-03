const express = require('express');

const adminAuth = require('../middleware/adminAuth');
const sellerController = require('../controller/admin/seller');

const router = express.Router();

router.post('/login', sellerController.loginSeller);
router.post('/create', adminAuth, sellerController.createSeller);
router.get('/get', adminAuth, sellerController.getSellers);
router.patch('/update/:id', adminAuth, sellerController.updateSeller);
router.delete('/delete/:id', adminAuth, sellerController.deleteSeller);

module.exports = router;


