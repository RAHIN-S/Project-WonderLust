const express = require('express');
const router = express.Router({ mergeParams: true });
const asyncWrap = require('../utils/wrapAsync.js');
const listing = require('../models/listing.js');
const expressError = require('../utils/ExpressErrors.js');
const review = require('../models/review.js');
const {isLoggedIn , validateReview, isReviewAuthor} = require("../middleware.js");
const reviewController = require('../controllers/reviews.js');

// add reviews
router.post('/', isLoggedIn, validateReview, asyncWrap(reviewController.createReview));

// Delete Review Route - 
router.delete("/:reviewId",isLoggedIn,isReviewAuthor, asyncWrap(reviewController.deleteReview));

module.exports = router;
