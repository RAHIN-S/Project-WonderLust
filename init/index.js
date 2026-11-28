const mongoose = require('mongoose')
const listing = require('../models/listing.js');
const initData = require('./data.js');

const MONGO_URL = 'mongodb://127.0.0.1:27017/wonderlust';

async function main(){
    await mongoose.connect(MONGO_URL);
    await listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj,owner:"6b01280294469e55094fdf7f"}));
    await listing.insertMany(initData.data);
    console.log('Data Stored!');
}

main()
    .then(() => {
        console.log('connected to DB');
    })
    .catch((err) => {
        console.error(err);
    });