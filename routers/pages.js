const express = require('express')
const router = express.Router()
const JobHunt = require('../models/jobHunt.js')
const moment = require('moment')
const { checkAuth } = require('../middleware/auth')

const { reqs, acts, locs } = require('../remoteLib/data');




//add
router.get('/add', checkAuth, async (req, res) => {
    res.render('add', { title: 'Add Job', reqs, acts, locs });
});

//doadd 
router.post('/doadd', checkAuth, async(req, res) => {
    await JobHunt.add(req.body);
    res.redirect('/');
})

//edit
router.get('/edit', checkAuth, async (req, res) => {
    const job = await JobHunt.edit(req.query.id);
    if (!job) return res.status(404).render('404', { title: 'Not found' });
    res.render('edit', { title: 'Edit Job', job, reqs, acts, locs, moment });
});

//doedit 
router.post('/doedit', checkAuth, async(req, res) => {
    await JobHunt.doedit(req.body);
    res.redirect('/list');
})

//delete
router.get('/delete', checkAuth, async (req, res) => {
    await JobHunt.delete(req.query.id);
    res.redirect('/list');
});


//list Sort
//List >> period=>all; sort=>date/company/jobtitle
router.get('/list/sort/:sortString', checkAuth, async (req, res) => {
    const jobList = await JobHunt.list('all', req.params.sortString);
    res.render('list', { title: 'Home', jobList, moment });
});

//list
//List >> period=>all; sort=>date/company/jobtitle
router.get('/list', checkAuth, async (req, res) => {
    const jobList = await JobHunt.list('all', 'date');
    res.render('list', { title: 'Home', jobList, moment });

});

//homepage (todays jobs)
//Homepage >> period=>today; sort=>date
router.get('/', checkAuth, async (req, res) => {
    const jobList = await JobHunt.list('today', 'date');
    res.render('index', { title: 'Home', jobList, moment });
    
});


module.exports = router