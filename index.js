require('dotenv').config();
const JobHunt = require('./models/jobHunt');
const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

JobHunt.connectDb()
    .then(() => {
        createApp().listen(PORT);
        console.log(`Watching on port : http://localhost:${PORT}`);
    })
    .catch((err) => {
        console.log(err);
        process.exit(1);
    });
