const API_KEY = "b672434f5213c5f303a3728ad9bd7d04";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");
const forecastContainer = document.getElementById("forecastContainer");
const recentCities = document.getElementById("recentCities");
const unitToggle = document.getElementById("unitToggle");
const weatherCard = document.getElementById("weatherCard");
const errorBox = document.getElementById("errorBox");
const alertBox = document.getElementById("alertBox");

let currentUnit = "metric";

window.addEventListener("DOMContentLoaded", () => {
  getWeather("Kolkata");
  loadRecentCities();
});

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();

  if (city === "") {
    showError("Please enter a city name.");
    return;
  }

  getWeather(city);
});

locationBtn.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(successLocation, errorLocation);
});

recentCities.addEventListener("change", (e) => {
  if (e.target.value) {
    getWeather(e.target.value);
  }
});

unitToggle.addEventListener("change", (e) => {
  currentUnit = e.target.value;
  getWeather(cityName.innerText);
});

async function getWeather(city) {
  hideError();

  try {
    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${currentUnit}`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${currentUnit}`;

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
      throw new Error("City not found.");
    }

    const weatherData = await weatherResponse.json();

    const forecastResponse = await fetch(forecastURL);
    const forecastData = await forecastResponse.json();

    displayWeather(weatherData);
    displayForecast(forecastData);

    saveRecentCity(city);

  } catch (error) {
    showError(error.message);
  }
}

function displayWeather(data) {

  cityName.innerText = data.name;

  temperature.innerText = `${Math.round(data.main.temp)} ${currentUnit === "metric" ? "°C" : "°F"}`;

  wind.innerText = `${data.wind.speed}`;

  humidity.innerText = `${data.main.humidity}%`;

  condition.innerText = data.weather[0].main;

  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  const weatherType = data.weather[0].main.toLowerCase();

  weatherCard.classList.remove("rainy-bg", "clear-bg", "cloudy-bg");

  if (weatherType.includes("rain")) {
    weatherCard.classList.add("rainy-bg");
  } else if (weatherType.includes("cloud")) {
    weatherCard.classList.add("cloudy-bg");
  } else {
    weatherCard.classList.add("clear-bg");
  }

  if (data.main.temp > 40) {
    alertBox.classList.remove("hidden");
    alertBox.innerText = "Extreme Heat Alert! Temperature is above 40°C.";
  } else {
    alertBox.classList.add("hidden");
  }
}

function displayForecast(data) {

  forecastContainer.innerHTML = "";

  const filteredData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

  filteredData.slice(0, 5).forEach(day => {

    const card = document.createElement("div");

    card.className = "forecast-card bg-slate-700 text-white rounded-xl p-4 shadow-lg";

    card.innerHTML = `
      <h3 class="font-bold mb-3">${day.dt_txt.split(" ")[0]}</h3>

      <img
        src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png"
        class="w-16"
      />

      <p class="mb-2">
        <i class="fa-solid fa-temperature-half"></i>
        Temp: ${Math.round(day.main.temp)}°
      </p>

      <p class="mb-2">
        <i class="fa-solid fa-wind"></i>
        Wind: ${day.wind.speed}
      </p>

      <p>
        <i class="fa-solid fa-droplet"></i>
        Humidity: ${day.main.humidity}%
      </p>
    `;

    forecastContainer.appendChild(card);
  });
}

function successLocation(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  getWeatherByCoords(lat, lon);
}

function errorLocation() {
  showError("Unable to access your location.");
}

async function getWeatherByCoords(lat, lon) {

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`;

    const response = await fetch(url);
    const data = await response.json();

    getWeather(data.name);

  } catch (error) {
    showError("Location weather failed.");
  }
}

function showError(message) {
  errorBox.classList.remove("hidden");
  errorBox.innerText = message;
}

function hideError() {
  errorBox.classList.add("hidden");
}

function saveRecentCity(city) {

  let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

  if (!cities.includes(city)) {
    cities.unshift(city);
  }

  cities = cities.slice(0, 5);

  localStorage.setItem("recentCities", JSON.stringify(cities));

  loadRecentCities();
}

function loadRecentCities() {

  let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

  recentCities.innerHTML = "";

  if (cities.length === 0) {
    recentCities.innerHTML = `<option>No recent cities</option>`;
    return;
  }

  recentCities.innerHTML = `<option value="">Select City</option>`;

  cities.forEach(city => {
    recentCities.innerHTML += `
      <option value="${city}">${city}</option>
    `;
  });
}
