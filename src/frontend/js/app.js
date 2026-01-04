// Get references to important DOM elements
const weatherForm = document.querySelector("#weather-form"); // the form element
const modeInputs = document.querySelectorAll('input[name="mode"]'); // radio buttons to choose mode
const addressGroup = document.querySelector("#address-group"); // address input container
const coordsGroup = document.querySelector("#coords-group"); // coordinates input container
const addressInput = document.querySelector("#address"); // address text input
const latInput = document.querySelector("#lat"); // latitude input
const lonInput = document.querySelector("#lon"); // longitude input
const messageOne = document.querySelector("#message-1"); // primary status message
const messageTwo = document.querySelector("#message-2"); // secondary/details message
const clearBtn = document.querySelector("#clear"); // clear button

// updateMode - show or hide inputs depending on selected mode
function updateMode() {
  const mode = document.querySelector('input[name="mode"]:checked').value;
  if (mode === "address") {
    // show address input, hide coordinate inputs
    addressGroup.classList.remove("hidden");
    coordsGroup.classList.add("hidden");
  } else {
    // show coordinate inputs, hide address input
    addressGroup.classList.add("hidden");
    coordsGroup.classList.remove("hidden");
  }
}

// Attach change listeners to radio buttons so mode updates when user switches
modeInputs.forEach((el) => el.addEventListener("change", updateMode));

// Clear button: empty inputs and messages
clearBtn.addEventListener("click", () => {
  addressInput.value = "";
  latInput.value = "";
  lonInput.value = "";
  messageOne.textContent = "";
  messageTwo.textContent = "";
});

// Handle form submission
weatherForm.addEventListener("submit", (e) => {
  e.preventDefault(); // prevent default form submit (page reload)

  const mode = document.querySelector('input[name="mode"]:checked').value;
  let url = "/weather";

  if (mode === "address") {
    // read address and validate
    const address = addressInput.value.trim();
    if (!address) {
      messageOne.textContent = "Please provide an address.";
      messageTwo.textContent = "";
      return;
    }
    // request URL with address
    url += "?address=" + encodeURIComponent(address);
  } else {
    // read lat & lon and validate
    const lat = latInput.value.trim();
    const lon = lonInput.value.trim();

    // Both fields must be provided
    if (!lat || !lon) {
      messageOne.textContent = "Please provide both latitude and longitude.";
      messageTwo.textContent = "";
      return;
    }

    // Convert to numbers and ensure they are valid
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
      messageOne.textContent = "Latitude and longitude must be valid numbers.";
      messageTwo.textContent = "";
      return;
    }

    // request URL with latitude & longitude
    url +=
      "?lat=" +
      encodeURIComponent(latNum) +
      "&lon=" +
      encodeURIComponent(lonNum);
  }

  // Show loading status
  messageOne.textContent = "Loading...";
  messageTwo.textContent = "";

  // Call the server's /weather endpoint
  fetch(url)
    .then((response) => {
      // Expect JSON from the server
      return response.json();
    })
    .then((data) => {
      // If server returned an error field, show it
      if (data.error) {
        messageOne.textContent = data.error;
        messageTwo.textContent = "";
        return;
      }

      // Show the location and the forecast message
      messageOne.textContent = data.location || "Unknown location";
      messageTwo.textContent = data.forecast || JSON.stringify(data, null, 2);
    })
    .catch((err) => {
      // Network or unexpected error
      console.error("error occurred:", err);
      messageOne.textContent = "Unable to connect to server.";
      messageTwo.textContent = "";
    });
});

// Initialize the UI to the correct mode on page load
updateMode();
