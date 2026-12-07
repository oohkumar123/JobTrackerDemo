require('dotenv').config();
const { sortKey, monthRange, startOfToday } = require('../lib/jobs');
const { MongoClient } = require("mongodb");
const ObjectId = require('mongodb').ObjectId;
class JobHunt {

    constructor() {
        this.uri = process.env.MONGO_URI;
        this.dbName = "jobHuntLive";
        this.collectionName = "jobs";
        this.collection = '';
    }

    async connectDb() {
        this.client = new MongoClient(this.uri);
        await this.client.connect();
        const database = this.client.db(this.dbName);
        this.collection = database.collection(this.collectionName);
    }

    schemeDB() {
        const recipes = [
            {
                _id: null,
                date: "1697560943526",
                companyName: "TipTopCompany",
                jobTitle: "Front End Engineer",
                jobLink: "https://www./jobhere.com/at45qgagad",   
            },
        ];

    }

    async list(period, sort, month) {
        let query = { acts: 'applied' };
        if (period === 'today') {
            query.date = { $gte: startOfToday() };
        } else if (period === 'month') {
            const range = monthRange(month);
            query = range ? { date: range, acts: 'applied' } : {};
        }

        try {
            const jobsList = [];
            await this.collection.find(query).sort(sortKey(sort)).forEach((job) => jobsList.push(job));
            return jobsList;
        } catch (err) {
            console.error(`Something went wrong trying to find the documents: ${err}\n`);
            return [];
        }
    }
    async add(data) {
        const date = new Date();
        data = {...data, date};
        try {
            await this.collection.insertOne(data);
        } catch (err) {
            console.error(`Something went wrong trying to find the documents: ${err}\n`);
        }
    }
    async edit(_id) {
        try {
            return await this.collection.findOne({ _id: new ObjectId(_id) });
        } catch (err) {
            console.error(`Something went wrong trying to find the documents: ${err}
`);
            return null;
        }
    }
    async doedit({_id, submit, ...data}) {
        try {
            await this.collection.updateOne(
                { _id: new ObjectId(_id) },
                {
                    $set:data
                }
            );

        } catch (err) {
            console.error(`Something went wrong trying to find the documents: ${err}\n`);
        }
    }
    async delete(id) {
        try {
            await this.collection.deleteOne({ _id: new ObjectId(id) });
        } catch (err) {
            console.error(`Something went wrong trying to delete documents: ${err}\n`);
        }    
    }
    async archive(ids) {
        try {
            await this.collection.updateMany(
                { _id: { $in: ids.map((id) => new ObjectId(id)) } },
                { $set: { acts: 'archived' } }
            );
        } catch (err) {
            console.error(`Something went wrong trying to archive documents: ${err}
`);
        }
    }

}
module.exports = new JobHunt;