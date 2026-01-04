const request = require("request");

// Convert an address string into latitude, longitude, and a display name.
// - address: string like "New York" or "1600 Amphitheatre Parkway"
// - callback: function(error, { latitude, longitude, location })
const geocode = (address, callback) => {
  // Build the geocoding URL (encode the address so spaces and symbols are safe).
  const url =
    "https://geocode.maps.co/search?q=" +
    encodeURIComponent(address) +
    "&api_key=695a02085e041112975393bjob1db98";

  // Request the geocoding data
  request({ url, json: true }, (error, { body }) => {
    // Network error
    if (error) {
      return callback("Unable to connect to location services!", undefined);
    }

    // No results or unexpected data shape
    if (!Array.isArray(body) || body.length === 0) {
      return callback(
        "Unable to find location. Try another search.",
        undefined
      );
    }

    // Use the first result: return lat, lon, and display name
    return callback(undefined, {
      latitude: body[0].lat,
      longitude: body[0].lon,
      location: body[0].display_name,
    });
  });
};

module.exports = geocode;
