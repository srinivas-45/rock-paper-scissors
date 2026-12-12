
// ========================================
// SKYSENSE WEATHER APPLICATION
// ========================================

// API: Open-Meteo (No API key required)

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

let currentCity = {
    name: "Hyderabad",
    country: "India",
    latitude: 17.385,
    longitude: 78.4867
};

let weatherData = null;
let isFahrenheit = false;


// ========================================
// DOM ELEMENTS
// ========================================

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("citySearch");
const searchBtn = document.getElementById("searchBtn");

const unitBtn = document.getElementById("unitBtn");
const themeBtn = document.getElementById("themeBtn");
const refreshBtn = document.getElementById("refreshBtn");


// ========================================
// WEATHER ICONS
// ========================================

function getWeatherInfo(code) {

    const weatherCodes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Freezing Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Freezing Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        85: ["Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Severe Thunderstorm", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown", "🌤️"];
}


// ========================================
// TEMPERATURE CONVERSION
// ========================================

function convertTemp(temp) {

    if (isFahrenheit) {
        return Math.round((temp * 9 / 5) + 32);
    }

    return Math.round(temp);
}


function temperatureUnit() {
    return isFahrenheit ? "°F" : "°C";
}


// ========================================
// SHOW / HIDE LOADING
// ========================================

function showLoading() {
    loading.classList.remove("hidden");
}

function hideLoading() {
    loading.classList.add("hidden");
}


// ========================================
// ERROR MESSAGE
// ========================================

function showError(message) {

    errorMessage.textContent = message;
    errorMessage.style.display = "block";

    setTimeout(() => {
        errorMessage.style.display = "none";
    }, 4000);
}


// ========================================
// FETCH WEATHER DATA
// ========================================

async function getWeather(latitude, longitude) {

    const url = new URL(WEATHER_API);

    url.search = new URLSearchParams({

        latitude: latitude,
        longitude: longitude,

        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "precipitation",
            "weather_code",
            "cloud_cover",
            "wind_speed_10m"
        ].join(","),

        hourly: [
            "temperature_2m",
            "uv_index"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset",
            "precipitation_sum"
        ].join(","),

        forecast_days: 4,
        timezone: "auto"

    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}


// ========================================
// MAIN WEATHER FUNCTION
// ========================================

async function loadWeather(
    latitude,
    longitude,
    cityName,
    country
) {

    showLoading();

    try {

        const data = await getWeather(latitude, longitude);

        weatherData = data;

        currentCity = {
            name: cityName,
            country: country,
            latitude: latitude,
            longitude: longitude
        };

        updateLocation();
        updateCurrentWeather(data);
        updateForecast(data);
        updateHighlights(data);
        updateSunInfo(data);
        updateTemperatureChart(data);
        updateWeatherTip(data);

        hideLoading();

    } catch (error) {

        hideLoading();

        showError(
            "Unable to load weather. Please check your internet connection."
        );

        console.error(error);

    }
}


// ========================================
// UPDATE LOCATION
// ========================================

function updateLocation() {

    document.getElementById("locationName").textContent =
        `${currentCity.name}, ${currentCity.country}`;

    document.getElementById("currentCity").textContent =
        currentCity.name;
}


// ========================================
// CURRENT WEATHER
// ========================================

function updateCurrentWeather(data) {

    const current = data.current;

    const info = getWeatherInfo(current.weather_code);

    document.getElementById("currentTemp").textContent =
        convertTemp(current.temperature_2m);

    document.querySelector(".degree").textContent =
        temperatureUnit();

    document.getElementById("weatherDescription").textContent =
        info[0];

    document.getElementById("mainWeatherIcon").textContent =
        info[1];

    const now = new Date();

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


// ========================================
// NEXT 3 DAYS FORECAST
// ========================================

function updateForecast(data) {

    const daily = data.daily;

    const forecastContainer =
        document.getElementById("forecastCards");

    forecastContainer.innerHTML = "";

    for (let i = 1; i <= 3; i++) {

        const info = getWeatherInfo(daily.weather_code[i]);

        const date = new Date(
            daily.time[i] + "T12:00:00"
        );

        const dayName = date.toLocaleDateString(
            "en-US",
            { weekday: "long" }
        );

        const maxTemp = convertTemp(
            daily.temperature_2m_max[i]
        );

        const minTemp = convertTemp(
            daily.temperature_2m_min[i]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `

            <p class="day">${dayName}</p>

            <div class="forecast-icon">
                ${info[1]}
            </div>

            <h3>${maxTemp}${temperatureUnit()}</h3>

            <p>Low: ${minTemp}${temperatureUnit()}</p>

            <p>${info[0]}</p>

        `;

        forecastContainer.appendChild(card);

    }

}


// ========================================
// TODAY'S HIGHLIGHTS
// ========================================

function updateHighlights(data) {

    const current = data.current;
    const daily = data.daily;

    document.getElementById("feelsLike").textContent =
        convertTemp(current.apparent_temperature);

    document.getElementById("windSpeed").textContent =
        Math.round(current.wind_speed_10m);

    document.getElementById("rainAmount").textContent =
        daily.precipitation_sum[0];

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m;

    document.getElementById("cloudCover").textContent =
        current.cloud_cover;

    const hourIndex = Math.min(
        new Date().getHours(),
        data.hourly.uv_index.length - 1
    );

    const uv = data.hourly.uv_index[hourIndex];

    document.getElementById("uvIndex").textContent =
        Math.round(uv);

    let uvText = "Low";

    if (uv >= 3 && uv < 6) {
        uvText = "Moderate";
    } else if (uv >= 6 && uv < 8) {
        uvText = "High";
    } else if (uv >= 8 && uv < 11) {
        uvText = "Very High";
    } else if (uv >= 11) {
        uvText = "Extreme";
    }

    document.getElementById("uvStatus").textContent =
        uvText;

    document.getElementById("feelsStatus").textContent =
        current.apparent_temperature > current.temperature_2m
            ? "Warmer than actual"
            : current.apparent_temperature < current.temperature_2m
            ? "Cooler than actual"
            : "Similar to actual";

}


// ========================================
// SUNRISE AND SUNSET
// ========================================

function updateSunInfo(data) {

    const sunrise = new Date(data.daily.sunrise[0]);
    const sunset = new Date(data.daily.sunset[0]);

    const formatTime = (date) => {

        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

    };

    document.getElementById("sunrise").textContent =
        formatTime(sunrise);

    document.getElementById("sunset").textContent =
        formatTime(sunset);

    const duration = sunset - sunrise;

    const hours = Math.floor(duration / 3600000);

    const minutes = Math.floor(
        (duration % 3600000) / 60000
    );

    document.getElementById("dayLength").textContent =
        `${hours}h ${minutes}m`;

}


// ========================================
// TEMPERATURE GRAPH
// ========================================

function updateTemperatureChart(data) {

    const svg = document.getElementById("temperatureChart");
    const labels = document.getElementById("chartLabels");

    svg.innerHTML = "";
    labels.innerHTML = "";

    const hourly = data.hourly;

    const now = new Date();

    const currentHour = now.getHours();

    const values = [];

    for (let i = currentHour; i < currentHour + 7; i++) {

        values.push({
            temp: convertTemp(hourly.temperature_2m[i]),
            time: hourly.time[i]
        });

    }

    if (!values.length) return;

    const width = 700;
    const height = 150;
    const padding = 20;

    const temps = values.map(v => v.temp);

    const min = Math.min(...temps) - 2;
    const max = Math.max(...temps) + 2;

    const range = Math.max(max - min, 1);

    const points = values.map((item, index) => {

        const x = padding +
            (index / Math.max(values.length - 1, 1)) *
            (width - padding * 2);

        const y = height -
            padding -
            ((item.temp - min) / range) *
            (height - padding * 2);

        return { x, y, temp: item.temp, time: item.time };

    });

    const linePath = points.map((p, i) => {

        return `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`;

    }).join(" ");

    const areaPath = `
        ${linePath}
        L ${points[points.length - 1].x} ${height}
        L ${points[0].x} ${height}
        Z
    `;

    svg.innerHTML = `

        <defs>

            <linearGradient id="chartGradient"
                x1="0" y1="0" x2="0" y2="1">

                <stop offset="0%"
                    stop-color="#7466f0"
                    stop-opacity="0.25"/>

                <stop offset="100%"
                    stop-color="#7466f0"
                    stop-opacity="0"/>

            </linearGradient>

        </defs>

        <path d="${areaPath}"
            fill="url(#chartGradient)"/>

        <path d="${linePath}"
            fill="none"
            stroke="#7162ed"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"/>

        ${points.map((p, i) => `

            <circle
                cx="${p.x}"
                cy="${p.y}"
                r="5"
                fill="#7162ed"
                stroke="white"
                stroke-width="2"/>

            <text
                x="${p.x}"
                y="${p.y - 13}"
                text-anchor="middle"
                font-size="12"
                fill="var(--text)">
                ${p.temp}°
            </text>

        `).join("")}

    `;

    points.forEach(p => {

        const date = new Date(p.time);

        const label = document.createElement("span");

        label.textContent = date.toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            }
        );

        labels.appendChild(label);

    });

}


// ========================================
// WEATHER INSIGHTS
// ========================================

function updateWeatherTip(data) {

    const current = data.current;

    let tip = "Have a wonderful day! Enjoy the weather.";

    if (current.precipitation > 0) {

        tip = "Rain is currently reported. Carry an umbrella when going outside.";

    } else if (current.temperature_2m > 35) {

        tip = "It is quite hot. Stay hydrated and avoid prolonged sun exposure.";

    } else if (current.wind_speed_10m > 30) {

        tip = "Strong winds are reported. Be careful when travelling outdoors.";

    } else if (current.relative_humidity_2m > 80) {

        tip = "Humidity is high. Stay comfortable and keep yourself hydrated.";

    } else if (current.weather_code === 0) {

        tip = "Clear skies! It is a good time to enjoy outdoor activities.";

    }

    document.getElementById("weatherTip").textContent = tip;

}


// ========================================
// CITY SEARCH
// ========================================

async function searchCity(city) {

    if (!city.trim()) {

        showError("Please enter a city name.");
        return;

    }

    showLoading();

    try {

        const response = await fetch(
            `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const result = await response.json();

        if (!result.results || result.results.length === 0) {

            hideLoading();

            showError("City not found. Try another city.");

            return;

        }

        const place = result.results[0];

        await loadWeather(
            place.latitude,
            place.longitude,
            place.name,
            place.country || ""
        );

        searchInput.value = "";

    } catch (error) {

        hideLoading();

        showError("City search failed.");

        console.error(error);

    }

}


// Search button

searchBtn.addEventListener("click", () => {

    searchCity(searchInput.value);

});


// Enter key search

searchInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchCity(searchInput.value);

    }

});


// ========================================
// OTHER CITIES
// ========================================

const cities = [

    {
        name: "London",
        country: "United Kingdom",
        lat: 51.5072,
        lon: -0.1276
    },

    {
        name: "New York",
        country: "USA",
        lat: 40.7128,
        lon: -74.0060
    },

    {
        name: "Tokyo",
        country: "Japan",
        lat: 35.6762,
        lon: 139.6503
    },

    {
        name: "Dubai",
        country: "UAE",
        lat: 25.2048,
        lon: 55.2708
    }

];


async function loadOtherCities() {

    const container = document.getElementById("otherCities");

    container.innerHTML = "";

    const results = await Promise.allSettled(

        cities.map(city =>
            getWeather(city.lat, city.lon)
        )

    );

    results.forEach((result, index) => {

        if (result.status !== "fulfilled") return;

        const city = cities[index];

        const weather = result.value.current;

        const info = getWeatherInfo(weather.weather_code);

        const card = document.createElement("div");

        card.className = "city-card";

        card.innerHTML = `

            <div>
                <div class="city-name">${city.name}</div>

                <div class="city-condition">
                    ${info[1]} ${info[0]}
                </div>
            </div>

            <div class="city-temp">
                ${convertTemp(weather.temperature_2m)}<small>${temperatureUnit()}</small>
            </div>

        `;

        card.addEventListener("click", () => {

            loadWeather(
                city.lat,
                city.lon,
                city.name,
                city.country
            );

        });

        container.appendChild(card);

    });

}


// ========================================
// CELSIUS / FAHRENHEIT
// ========================================

unitBtn.addEventListener("click", () => {

    if (!weatherData) return;

    isFahrenheit = !isFahrenheit;

    unitBtn.textContent = isFahrenheit ? "°F" : "°C";

    updateCurrentWeather(weatherData);
    updateForecast(weatherData);
    updateHighlights(weatherData);
    updateTemperatureChart(weatherData);

    loadOtherCities();

});


// ========================================
// DARK MODE
// ========================================

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeBtn.innerHTML = darkMode
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';

});


// ========================================
// REFRESH WEATHER
// ========================================

refreshBtn.addEventListener("click", () => {

    loadWeather(
        currentCity.latitude,
        currentCity.longitude,
        currentCity.name,
        currentCity.country
    );

});


// ========================================
// INITIALIZE APPLICATION
// ========================================

async function initializeApp() {

    await loadWeather(
        currentCity.latitude,
        currentCity.longitude,
        currentCity.name,
        currentCity.country
    );

    loadOtherCities();

}


// START APPLICATION

initializeApp();
