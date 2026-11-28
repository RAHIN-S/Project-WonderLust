const express = require('express');
const router = express.Router();
const asyncWrap = require('../utils/wrapAsync.js');
const listing = require('../models/listing.js');
const { listingSchema } = require('../schema.js');
const expressError = require('../utils/ExpressErrors.js');
const { isLoggedIn, isOwner, validateListing } = require('../middleware.js');
const listingController = require('../controllers/listings');

// File uploading and handling 
const {storage} = require('../cloudConfig.js');
const multer = require('multer');
const upload = multer({ storage });

// index route and create listing
router.route('/')
    .get(isLoggedIn, asyncWrap(listingController.index))
    .post(isLoggedIn,upload.single('listing[image]'),
    validateListing, 
    asyncWrap(listingController.createListing)
);
    

// new route
router.get('/new', isLoggedIn, listingController.renderNewForm);


// show route (.get) - delete route (.delete) - update route (.put) --
router.route('/:id')
    .get(asyncWrap(listingController.showListings))
    .delete(isLoggedIn, isOwner, asyncWrap(listingController.deleteListing))
    .put(isLoggedIn, isOwner,upload.single('listing[image]'), validateListing, asyncWrap(listingController.updateListing));

// Edit Route 
router.get('/:id/edit', isLoggedIn, asyncWrap(listingController.editListing));


module.exports = router;