const request = require("request");

// Gets the forecast for given latitude and longitude.
// - latitude, longitude: numbers or numeric strings
// - callback: function(error, message)
const forecast = (latitude, longitude, callback) => {
  // Build Open-Meteo API URL with fields we need and desired units.
  const url =
    "https://api.open-meteo.com/v1/forecast?" +
    "latitude=" +
    latitude +
    "&longitude=" +
    longitude +
    "&current=temperature_2m,precipitation,weathercode" +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    "&temperature_unit=fahrenheit" + // use Fahrenheit for temperatures
    "&precipitation_unit=inch" + // use inches for precipitation
    "&timezone=auto"; // local timezone for daily values

  // Request the weather data
  request({ url, json: true }, (error, { body } = {}) => {
    // Network error
    if (error) {
      return callback("Unable to connect to weather service!", undefined);
    }

    // Missing or unexpected response
    if (!body || body.error || !body.current || !body.daily) {
      return callback("Unable to find location", undefined);
    }

    // Pull out the pieces we want and make a simple message
    const current = body.current;
    const todayIndex = 0;

    const message =
      " It is currently " +
      current.temperature_2m +
      " degrees out. The high today is " +
      body.daily.temperature_2m_max[todayIndex] +
      " with a low of " +
      body.daily.temperature_2m_min[todayIndex] +
      ". There is a " +
      body.daily.precipitation_probability_max[todayIndex] +
      "% chance of rain.";

    // Return the message (no error)
    callback(undefined, message);
  });
};

module.exports = forecast;
