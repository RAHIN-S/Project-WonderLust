const listing = require('../models/listing.js');
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const accessToken = process.env.MAP;
const geocodingClient = mbxGeocoding({ accessToken: accessToken });



module.exports.index = async (req, res, next) => {
    const allListings = await listing.find({});
    res.render('listings/index.ejs', { allListings });
    // console.log(allListings);
};

module.exports.renderNewForm = (req, res) => {
    res.render('listings/new.ejs');
};

module.exports.showListings = async (req, res, next) => {
    const { id } = req.params;
    const list = await listing.findById(id).populate({ path: "reviews", populate: { path: "author" }, }).populate("owner");

    if (!list) {
        req.flash('error', "Listing you requested for does not exists!")
        // throw new expressError(404, "Listing not found");
        return res.redirect('/listings');
    }
    res.render('listings/show.ejs', { list });
};

module.exports.createListing = async (req, res, next) => {
    let response = await geocodingClient.forwardGeocode({
        query:req.body.listing.location,
        limit:1,
    })
    .send();
    
    // res.send("Done");

    let url = req.file.path;
    let filename = req.file.filename;

    const listingData = { ...req.body.listing };
    if (listingData.link) {
        listingData.image = { url: listingData.link };
        delete listingData.link;
    }
    const newListing = new listing(listingData);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    newListing.geometry = response.body.features[0].geometry;
    let savedListing = await newListing.save();
    console.log(savedListing);
    console.log(newListing);
    console.log(req.user);
    req.flash('success', 'New Listing Created! ');
    res.redirect('/listings');

    // console.log(listing);
};

module.exports.deleteListing = async (req, res, next) => {
    let { id } = req.params;
    let deletedList = await listing.findByIdAndDelete(id);
    console.log(`Item id - ${id} deleted ! `);
    req.flash('success', ' Listing Deleted ! ');
    res.redirect('/listings');
};

module.exports.editListing = async (req, res, next) => {
    const { id } = req.params;
    const list = await listing.findById(id);
    req.flash('success', ' Listing Updated ! ');
    if (!list) {
        req.flash('error', "Listing you requested for does not exists!")
        // throw new expressError(404, "Listing not found");
        return res.redirect('/listings');
    }
    let originalImageURL = list.image.url;
    originalImageURL = originalImageURL.replace('/upload', '/upload/h_300,w_250');
    res.render('listings/edit.ejs', { list, originalImageURL });
    // console.log(list);
};

module.exports.updateListing = async (req, res, next) => {

    let { id } = req.params;
    const listingData = { ...req.body.listing };
    // image link insert 
    let list = await listing.findByIdAndUpdate(id, listingData, { runValidators: true });
    if (typeof req.file !== 'undefined') {
        let url = req.file.path;
        let filename = req.file.filename;
        list.image = { url, filename };
        await list.save();
    }
    req.flash('success', 'Listing Updated!');
    res.redirect(`/listings/${id}`);
};