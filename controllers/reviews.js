const listing = require('../models/listing.js');
const review = require('../models/review.js');
const expressError = require('../utils/ExpressErrors.js');
const asyncWrap = require('../utils/wrapAsync.js');

module.exports.createReview = async (req, res) => {

    const currentListing = await listing.findById(req.params.id);

    if (!currentListing) {
        throw new expressError(404, 'Listing not found');
    }
    const newReview = new review(req.body.review);
    newReview.author = req.user._id;
    currentListing.reviews.push(newReview._id);
    console.log(newReview);
    await newReview.save();
    await currentListing.save();
    req.flash('success', ' Review Added ! ');

    res.redirect(`/listings/${req.params.id}`);
};

module.exports.deleteReview = async (req, res, next) => {
    let { id, reviewId } = req.params;
    await listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await review.findByIdAndDelete(reviewId);
    req.flash('success', ' Review Deleted ! ');

    res.redirect(`/listings/${id}`);
};