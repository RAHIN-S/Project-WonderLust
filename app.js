
const dns = require('node:dns');

if (process.env.NODE_ENV != 'production') {
    require('dotenv').config()
}

dns.setServers(['1.1.1.1', '8.8.8.8']);

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const listing = require('./models/listing.js');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const asyncWrap = require('./utils/wrapAsync.js');
const expressError = require('./utils/ExpressErrors.js');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const { MongoStore } = require('connect-mongo');

const reviewRouter = require('./routes/reviews.js');
const listingRouter = require('./routes/listing.js');
const userRouter = require('./routes/user.js');

const User = require('./models/user.js');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.engine('ejs', ejsMate);
const PORT = 8080;

app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

const dbUrl = process.env.ATLAS_DB_URI;

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret: process.env.SECRET,
    },
    touchAfter: 24*60*60,
});

store.on("error", (err) => {
    console.log("Error in Mongo Session Store", err);
});

const sessionConfig = {
    store,
    secret: "supersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,  // 7 days (milliseconds)
        maxAge: 7 * 24 * 60 * 60 * 1000,   // expiry date from date setted 
        httpOnly: true
    },
};

app.use(session(sessionConfig));
app.use(flash());


// passport middlewares ->
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// listing routes -- >
app.use('/listings', listingRouter);
app.use('/listings/:id/reviews', reviewRouter);
app.use('/', userRouter);


async function main() {
    await mongoose.connect(dbUrl, {
        serverSelectionTimeoutMS: 15000
    });
}

// index route
app.get('/', asyncWrap(async (req, res, next) => {
    // res.send('All Recored found here');
    const allListings = await listing.find({});
    res.render('listings/index.ejs', { allListings });
    // console.log(allListings);
}));

app.all('/{*splat}', (req, res, next) => {
    next(new expressError(404, "Page Not Found ! "));
});

// creating a middleware - (to handle errors)
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong !" } = err;
    // res.status(statusCode).send(message);
    res.render('errors.ejs', { message });
});

main()
    .then(() => {
        console.log('Connection Established ! ');
        app.listen(PORT, () => {
            console.log('Server Running.');
        });
    })
    .catch((err) => {
        console.error(`MongoDB connection failed: ${err.message}`);
        process.exitCode = 1;
    });