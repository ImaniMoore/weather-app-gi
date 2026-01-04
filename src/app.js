const path = require("path");
const express = require("express");
const geocode = require("./utils/geocode");
const forecast = require("./utils/forecast");

const app = express();
const port = process.env.PORT || 3000;

// Serve files from the public folder.
const publicDirectoryPath = path.join(__dirname, "../src/frontend");
app.use(express.static(publicDirectoryPath));

// /weather endpoint has two ways to get weather:
// 1) ?address=Some+Place  -> geocode the address, then get forecast
// 2) ?lat=12.34&lon=56.78 -> use the coordinates directly
app.get("/weather", (req, res) => {
  const { address, lat, lon } = req.query;

  // If both lat and lon are provided, use them directly
  if (typeof lat !== "undefined" && typeof lon !== "undefined") {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);

    // Basic validation: latitude and longitude must be numbers
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.send({
        error: "Latitude and longitude must be valid numbers.",
      });
    }

    // Call forecast with the latitude and longitude
    return forecast(latitude, longitude, (error, forecastData) => {
      if (error) {
        return res.send({ error }); // send back error string from forecast
      }

      // Successful response includes forecast text and the coordinates used
      return res.send({
        forecast: forecastData,
        location: `Lat: ${latitude}, Lon: ${longitude}`,
        coordinates: { latitude, longitude },
      });
    });
  }

  // If no coordinates, require an address
  if (!address) {
    return res.send({
      error: "You must provide an address or latitude & longitude!",
    });
  }

  // Geocode the address to get coordinates, then call forecast
  geocode(address, (error, { latitude, longitude, location } = {}) => {
    if (error) {
      return res.send({ error }); // send back error string from geocode
    }

    forecast(latitude, longitude, (error, forecastData) => {
      if (error) {
        return res.send({ error }); // send back error string from forecast
      }

      // Successful response includes forecast text and the resolved location
      res.send({
        forecast: forecastData,
        location,
        address,
      });
    });
  });
});

// Start the server
app.listen(port, () => {
  console.log("Server is up on port " + port);
});
