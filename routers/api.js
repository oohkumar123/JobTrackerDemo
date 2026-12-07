const express = require('express');
const JobHunt = require('../models/jobHunt.js');
const { checkApiAuth } = require('../middleware/auth');

const router = express.Router();
router.use(checkApiAuth);

router.get('/typeAhead', async (req, res) => {
    res.send(await JobHunt.list('all', 'date'));
});

router.get('/month/:month', async (req, res) => {
    res.send(await JobHunt.list('month', 'date', req.params.month));
});

router.post('/archive', async (req, res) => {
    if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Expected a list of ids.' });
    await JobHunt.archive(req.body);
    res.json({ ok: true });
});

module.exports = router;
