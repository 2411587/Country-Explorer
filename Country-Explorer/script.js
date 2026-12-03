function searchCountry() {
    var name = document.getElementById("countryName").value.trim();
    var countryContainer = document.getElementById("showCountries");
    if (name == "") {
        countryContainer.textContent = "Please enter a country name!";
        return;
    }
    countryContainer.textContent = "Loading country information...";
    var web = "/.netlify/functions/countries?name=" + encodeURIComponent(name);
    fetch(web)
    .then(response => response.json())
    .then(data => {
        if (data.error) { throw new Error(data.error); }
        return data;
    })
    .then(data => moreSteps(data))
    .catch(error => {
        countryContainer.textContent = error.message || "Unable to load country information!";
    });
}

function moreSteps(data) {
    var countryContainer = document.getElementById("showCountries");
    countryContainer.textContent = "";
    if (data.length == 0) {
        countryContainer.textContent = "Country not found!";
        return;
    }
    for (var a = 1; a <= data.length; a++) {
        var country = data[a-1];
        var capitals = country.capitals || [];
        var capitalInfo = capitals.find(item => item.attributes?.primary) || capitals[0];
        var capital = capitals.map(item => item.name).join(", ") || "Not available";
        var languages = (country.languages || []).map(item =>
            typeof item == "string" ? item : (item.name?.english || item.name?.common || (typeof item.name == "string" ? item.name : "") || item.english_name || item.name_english || item.english || item.native_name || item.name_native || item.iso_639_3 || "")
        ).filter(Boolean).join(", ");
        var coordinates = country.coordinates || {};
        var location = country.names.common + " (country reference point)";
        if (capitalInfo && Number.isFinite(capitalInfo.coordinates?.lat) &&
            Number.isFinite(capitalInfo.coordinates?.lng)) {
            coordinates = capitalInfo.coordinates;
            location = capitalInfo.name;
        }
        var latitude = Number.isFinite(coordinates.lat) ? coordinates.lat : null;
        var longitude = Number.isFinite(coordinates.lng) ? coordinates.lng : null;
        var flag = country.flag?.url_png || country.flag?.url_svg || "";
        var population = country.population == null ? "Not available" : country.population.toLocaleString();
        var area = country.area?.kilometers == null ? "Not available" : country.area.kilometers.toLocaleString() + " km²";
        var newDiv = document.createElement("div");
        newDiv.classList.add("format");
        newDiv.innerHTML = `
            <img src="${flag}" alt="${country.names.common} flag">
            <h2>${country.names.common}</h2>
            <p><b>Official Name:</b> ${country.names.official}</p>
            <p><b>Capital:</b> ${capital}</p>
            <p><b>Population:</b> ${population}</p>
            <p><b>Region:</b> ${country.region}</p>
            <p><b>Area:</b> ${area}</p>
            <p><b>Languages:</b> ${languages || "Not available"}</p>
            <p><b>Weather Location:</b> ${location}</p>
            <button onclick="showWeather(${latitude}, ${longitude}, 'weather${a}')">More Details - Weather</button>
            <div class="weather" id="weather${a}"></div>
        `;
        countryContainer.appendChild(newDiv);
    }
}

function showWeather(latitude, longitude, weatherId) {
    var weatherContainer = document.getElementById(weatherId);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        weatherContainer.textContent = "Location coordinates unavailable.";
        return;
    }
    weatherContainer.textContent = "Loading weather...";
    var web = "https://api.open-meteo.com/v1/forecast?latitude=" + latitude
        + "&longitude=" + longitude
        + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation"
        + "&timezone=auto";
    fetch(web)
    .then(response => response.json())
    .then(data => weatherSteps(data, weatherContainer))
    .catch(error => {
        weatherContainer.textContent = "Unable to load weather information!";
    });
}

function weatherSteps(data, weatherContainer) {
    var weather = data.current;
    weatherContainer.innerHTML = `
        <h3>Current Weather Information</h3>
        <p><b>Temperature:</b> ${weather.temperature_2m} °C</p>
        <p><b>Feels Like:</b> ${weather.apparent_temperature} °C</p>
        <p><b>Humidity:</b> ${weather.relative_humidity_2m}%</p>
        <p><b>Wind Speed:</b> ${weather.wind_speed_10m} km/h</p>
        <p><b>Precipitation:</b> ${weather.precipitation} mm</p>
        <p><b>Local Time:</b> ${weather.time}</p>
    `;
}
