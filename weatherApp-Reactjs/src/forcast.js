import React, { useState, useEffect } from "react";
import axios from "axios";
import apiKeys from "./apiKeys";
import ReactAnimatedWeather from "react-animated-weather";

function Forcast(props) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState(null);
  const [weather, setWeather] = useState({});

  const defaults = {
    color: "white",
    size: 112,
    animate: true,
  };

  const search = (city) => {
    const searchTerm = city && city !== "[object Object]" ? city : query;

    if (!searchTerm) return; // Don't search if query is empty

    axios
      .get(`${apiKeys.base}weather?q=${searchTerm}&units=metric&APPID=${apiKeys.key}`)
      .then((response) => {
        setWeather(response.data);
        setQuery("");
        setError(null);
      })
      .catch(() => {
        setWeather({});
        setError({ message: "Not Found", query: searchTerm });
      });
  };

  useEffect(() => {
    search("Delhi");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Intentionally only run once on mount

  return (
    <div className="forecast">
      <div className="forecast-icon">
        <ReactAnimatedWeather
          icon={props.icon}
          color={defaults.color}
          size={defaults.size}
          animate={defaults.animate}
        />
      </div>
      <div className="today-weather">
        <h3>{props.weather}</h3>
        <div className="search-box">
          <input
            type="text"
            className="search-bar"
            placeholder="Search any city"
            onChange={(e) => setQuery(e.target.value)}
            value={query}
            onKeyDown={(e) => e.key === "Enter" && search()}
          />
          <div className="img-box">
            <img
              src="https://images.avishkaar.cc/workflow/newhp/search-white.png"
              alt="Search"
              onClick={() => search()}
              style={{ cursor: "pointer" }}
            />
          </div>
        </div>

        <ul>
          {weather.main ? (
            <>
              <li className="cityHead">
                <p>
                  {weather.name}, {weather.sys.country}
                </p>
                <img
                  className="temp"
                  src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}.png`}
                  alt={weather.weather[0].description || "weather icon"}
                />
              </li>
              <li>
                Temperature{" "}
                <span className="temp">
                  {Math.round(weather.main.temp)}°C ({weather.weather[0].main})
                </span>
              </li>
              <li>
                Humidity{" "}
                <span className="temp">{Math.round(weather.main.humidity)}%</span>
              </li>
              <li>
                Visibility{" "}
                <span className="temp">{(weather.visibility / 1000).toFixed(1)} km</span>
              </li>
              <li>
                Wind Speed{" "}
                <span className="temp">{Math.round(weather.wind.speed)} Km/h</span>
              </li>
            </>
          ) : (
            error && (
              <li>
                {error.query} {error.message}
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
}

export default Forcast;
