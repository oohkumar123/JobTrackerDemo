const crypto = require('crypto');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const pages = require('./routers/pages');
const apis = require('./routers/api');
const { login, logout } = require('./middleware/auth');
const { safeLink } = require('./lib/jobs');

function createApp({ secret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex') } = {}) {
    const app = express();
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));
    app.locals.safeLink = safeLink;
    app.use(express.static(path.join(__dirname, 'public')));
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());
    app.use(cookieParser(secret));

    app.get('/login', (req, res) => res.render('login', { title: 'Login' }));
    app.post('/login', login);
    app.get('/logout', logout);
    app.use('/api', apis);
    app.use('/', pages);
    app.use((req, res) => res.status(404).render('404', { title: 'Not found' }));
    return app;
}

module.exports = { createApp };
