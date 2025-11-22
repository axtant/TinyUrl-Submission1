const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/linksController');

router.get('/:code', async (req, res, next) => {
    try {
        const updated = await ctrl.incrementAndGet(req.params.code);
        if (!updated) return res.status(404).send('not found');
        res.redirect(302, updated.url);
    } catch (e) { next(e); }
});

module.exports = router;
