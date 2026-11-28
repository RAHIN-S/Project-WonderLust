
const MapToken = MyMapToken;

const map = new mapboxgl.Map({
    accessToken: MapToken,

    container: 'map',
    style: 'mapbox://styles/mapbox/standard', // Use the standard style for the map
    projection: 'globe', // display the map as a globe
    zoom: 9, // initial zoom level, 0 is the world view, higher values zoom in
    center: listing.geometry.coordinates, // center the map on this longitude and latitude
});
console.log(listing.geometry.coordinates);

const marker = new mapboxgl.Marker({color:"red"})
    .setLngLat(listing.geometry.coordinates)
    .setPopup(new mapboxgl.Popup({offset: 25})
    .setHTML(`
        <h1>${listing.title}</h1>
        <p>Exact location provied after booking.</p>`))
    .addTo(map);
