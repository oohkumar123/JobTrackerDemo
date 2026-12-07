const COOKIE = 'authenticated';
const OPTIONS = { signed: true, httpOnly: true, sameSite: 'lax' };

const login = (req, res) => {
    const { username, password } = req.body;
    const { USERNAME, PASSWORD } = process.env;
    if (USERNAME && PASSWORD && username === USERNAME && password === PASSWORD) {
        res.cookie(COOKIE, 'yes', { ...OPTIONS, maxAge: 900000 });
        return res.redirect('/list');
    }
    res.redirect('/login');
};

const logout = (req, res) => {
    res.clearCookie(COOKIE);
    res.redirect('/login');
};

// the cookie is signed, so a visitor can't just make one up
const loggedIn = (req) => req.signedCookies[COOKIE] === 'yes';

const checkAuth = (req, res, next) => (loggedIn(req) ? next() : res.redirect('/login'));
const checkApiAuth = (req, res, next) => (loggedIn(req) ? next() : res.status(401).json({ error: 'Please log in.' }));

module.exports = { login, logout, checkAuth, checkApiAuth };
