import React from "react";
import apiKeys from "./apiKeys";
import Clock from "react-live-clock";
import Forcast from "./forcast";
import loader from "./images/WeatherIcons.gif";
import ReactAnimatedWeather from "react-animated-weather";

const dateBuilder = (d) => {
  let months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  let days = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday",
  ];

  let day = days[d.getDay()];
  let date = d.getDate();
  let month = months[d.getMonth()];
  let year = d.getFullYear();

  return `${day}, ${date} ${month} ${year}`;
};

const defaults = {
  color: "white",
  size: 112,
  animate: true,
};

class Weather extends React.Component {
  state = {
    lat: undefined,
    lon: undefined,
    errorMessage: undefined,
    temperatureC: undefined,
    temperatureF: undefined,
    city: undefined,
    country: undefined,
    humidity: undefined,
    description: undefined,
    icon: "CLEAR_DAY",
    sunrise: undefined,
    sunset: undefined,
    errorMsg: undefined,
    loading: true,
  };

  // ✅ Get browser location
  getPosition = () => {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });
  };

  // ✅ Fetch weather data
  getWeather = async (lat, lon) => {
  try {
    const url = `${apiKeys.base}weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKeys.key}`;
    console.log("Weather API URL:", url); // 👈 Shows full URL in console

    const api_call = await fetch(url);
    const data = await api_call.json();

    console.log("Weather API Response:", data); // 👈 Shows response in console

    if (data && data.main && data.weather && data.sys) {
      this.setState({
        lat: lat,
        lon: lon,
        city: data.name,
        temperatureC: Math.round(data.main.temp),
        temperatureF: Math.round(data.main.temp * 1.8 + 32),
        humidity: data.main.humidity,
        main: data.weather[0].main,
        country: data.sys.country,
      });
    } else {
      console.error("Invalid weather data received:", data);
    }
  } catch (error) {
    console.error("Error fetching weather:", error);
  }
};


  // ✅ Map weather condition → icon
  updateWeatherIcon = (main) => {
    const iconMap = {
      Haze: "CLEAR_DAY",
      Clouds: "CLOUDY",
      Rain: "RAIN",
      Snow: "SNOW",
      Dust: "WIND",
      Drizzle: "SLEET",
      Fog: "FOG",
      Smoke: "FOG",
      Tornado: "WIND",
    };
    this.setState({ icon: iconMap[main] || "CLEAR_DAY" });
  };

  async componentDidMount() {
    try {
      const position = await this.getPosition();
      const { latitude, longitude } = position.coords;

      this.setState({ lat: latitude, lon: longitude }, () => {
        this.getWeather(this.state.lat, this.state.lon);

        this.timerID = setInterval(() => {
          this.getWeather(this.state.lat, this.state.lon);
        }, 600000); // every 10 minutes
      });
    } catch (err) {
      console.error("Geolocation error:", err);

      // fallback → Delhi
      this.setState({ lat: 28.67, lon: 77.22 }, () => {
        this.getWeather(this.state.lat, this.state.lon);
      });
    }
  }

  componentWillUnmount() {
    clearInterval(this.timerID);
  }

  render() {
    if (this.state.temperatureC) {
      return (
        <React.Fragment>
          <div className="city">
            <div className="title">
              <h2>{this.state.city}</h2>
              <h3>{this.state.country}</h3>
            </div>
            <div className="mb-icon">
              {" "}
              <ReactAnimatedWeather
                icon={this.state.icon}
                color={defaults.color}
                size={defaults.size}
                animate={defaults.animate}
              />
              <p>{this.state.main}</p>
            </div>
            <div className="date-time">
              <div className="dmy">
                <div id="txt"></div>
                <div className="current-time">
                  <Clock format="HH:mm:ss" interval={1000} ticking={true} />
                </div>
                <div className="current-date">{dateBuilder(new Date())}</div>
              </div>
              <div className="temperature">
                <p>
                  {this.state.temperatureC}°<span>C</span>
                </p>
                {/* <span className="slash">/</span>
                {this.state.temperatureF} &deg;F */}
              </div>
            </div>
          </div>
          <Forcast icon={this.state.icon} weather={this.state.main} />
        </React.Fragment>
      );
    } else if (this.state.loading) {
      return (
        <React.Fragment>
          <img src={loader} alt="" style={{ width: "50%", WebkitUserDrag: "none" }} />
          <h3 style={{ color: "white", fontSize: "22px", fontWeight: "600" }}>
            Detecting your location
          </h3>
          <h3 style={{ color: "white", marginTop: "10px" }}>
            Your current location wil be displayed on the App <br></br> & used
            for calculating Real time weather.
          </h3>
        </React.Fragment>
      );
    } else if (this.state.errorMsg) {
      return <p>{this.state.errorMsg}</p>;
    } else {
      return <p>Detecting your location...</p>;
    }
  }
}

export default Weather;
