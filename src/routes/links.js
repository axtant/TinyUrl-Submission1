const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/linksController');
const { createSchema } = require('../validators/linkValidator');
const Joi = require('joi');

router.post('/', async (req, res, next) => {
    try {
        const { error, value } = createSchema.validate(req.body);
        if (error) return res.status(422).json({ error: error.message });
        const created = await ctrl.createLink(value);
        res.status(201).json(created);
    } catch (e) { next(e); }
});

router.get('/', async (req, res, next) => {
    try {
        const rows = await ctrl.listLinks();
        res.json(rows);
    } catch (e) { next(e); }
});

router.get('/:code', async (req, res, next) => {
    try {
        const row = await ctrl.getLink(req.params.code);
        if (!row) return res.status(404).json({ error: 'not found' });
        res.json(row);
    } catch (e) { next(e); }
});

router.delete('/:code', async (req, res, next) => {
    try {
        const deleted = await ctrl.deleteLink(req.params.code);
        if (!deleted) return res.status(404).json({ error: 'not found' });
        res.status(204).send();
    } catch (e) { next(e); }
});

module.exports = router;
