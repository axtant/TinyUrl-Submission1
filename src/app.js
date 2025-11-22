const express = require('express');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');
const app = express();

const path = require('path');
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public'))); // Serve static files
app.use('/api/links', linksRouter);   // handles /api/links and /api/links/:code
app.use('/healthz', (req, res) => res.json({ ok: true, version: '1.0' }));
app.use('/', redirectRouter);         // must be last - handles GET /:code

// error handler
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({ error: err.message || 'internal' });
});

module.exports = app;
