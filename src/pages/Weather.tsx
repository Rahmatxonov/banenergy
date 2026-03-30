import { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, Search } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface Weather {
  city: string;
  country: string;
  temp: number;
  description: string;
  icon: string;
  humidity: number;
  wind: number;
  pressure: number;
  visibility: number;
}

interface ForecastItem {
  dt_txt: string;
  main: { temp: number };
}

export default function Weather() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);
  const [weekly, setWeekly] = useState<any[]>([]);
  const [city, setCity] = useState('');
  const [error, setError] = useState('');

  const API = import.meta.env.VITE_WEATHER_API;

  // 🔧 FETCH WEATHER
  const fetchWeather = async (url: string) => {
    try {
      if (!API) {
        setError('❌ API key topilmadi (.env ni tekshir)');
        return;
      }

      setError('');

      const res = await fetch(url);
      const data = await res.json();

      if (data.cod !== 200) {
        setError('❌ Shahar topilmadi');
        return;
      }

      setWeather({
        city: data.name,
        country: data.sys.country,
        temp: Math.round(data.main.temp),
        description: data.weather[0].description,
        icon: data.weather[0].main,
        humidity: data.main.humidity,
        wind: Math.round(data.wind.speed * 3.6),
        pressure: data.main.pressure,
        visibility: Math.round(data.visibility / 1000),
      });

      fetchForecast(data.name);
      fetchWeekly(data.name);
    } catch {
      setError('❌ Internet xato');
    }
  };

  // ⏱ FORECAST (24 soat)
  const fetchForecast = async (city: string) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API}&units=metric`,
      );
      const data = await res.json();
      setForecast(data.list.slice(0, 8));
    } catch {
      setError('❌ Forecast xato');
    }
  };

  // 📅 WEEKLY (7 kun)
  const fetchWeekly = async (city: string) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API}&units=metric`,
      );

      const data = await res.json();
      const daily = data.list.filter((_: any, i: number) => i % 8 === 0);
      setWeekly(daily);
    } catch {
      setError('❌ Weekly xato');
    }
  };

  // 🤖 AI Advice
  const getAdvice = () => {
    if (!weather) return '';

    if (weather.temp > 30) return '🔥 Juda issiq, suv ichishni unutmang';
    if (weather.temp < 10) return '🧥 Sovuq, issiq kiyin';
    if (weather.description.includes('rain'))
      return '☔ Yomg‘ir, soyabon oling';

    return '😊 Ob-havo yaxshi';
  };

  // 🌍 CITY SEARCH
  const getCity = (name: string) => {
    if (!name.trim()) {
      setError('❌ Shahar kiriting');
      return;
    }

    fetchWeather(
      `https://api.openweathermap.org/data/2.5/weather?q=${name}&appid=${API}&units=metric`,
    );
  };

  // 📍 LOCATION
  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(
          `https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${API}&units=metric`,
        );
      },
      () => getCity('Tashkent'),
    );
  };

  useEffect(() => {
    getLocation();
  }, []);

  const chartData = forecast.map((item) => ({
    time: new Date(item.dt_txt).getHours(),
    temp: item.main.temp,
  }));

  const Icon =
    weather?.icon?.toLowerCase() === 'rain'
      ? CloudRain
      : weather?.icon?.toLowerCase() === 'clouds'
        ? Cloud
        : Sun;

  return (
    <div className="min-h-screen relative">
      {/* BACKGROUND */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1502082553048-f009c37129b9')] bg-cover bg-center" />
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div className="relative p-6">
        {/* SEARCH */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            getCity(city);
          }}
          className="flex gap-2 mb-6"
        >
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Shahar..."
            className="flex-1 p-3 rounded-xl bg-white/20 text-white placeholder-white outline-none backdrop-blur-md"
          />
          <button className="bg-blue-500 px-4 text-white rounded-xl">
            <Search />
          </button>
        </form>

        {error && <p className="text-red-400">{error}</p>}

        <div className="grid md:grid-cols-2 gap-6">
          {/* LEFT */}
          {weather && (
            <div className="bg-white/20 backdrop-blur-xl border border-white/20 shadow-xl rounded-2xl p-6 text-white">
              <div className="flex items-center gap-4">
                <Icon size={48} />
                <div className="text-6xl font-bold">{weather.temp}°</div>
              </div>

              <p className="mt-2 capitalize text-lg">{weather.description}</p>
              <p className="text-sm opacity-80">
                {weather.city}, {weather.country}
              </p>

              <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
                <div>💧 {weather.humidity}%</div>
                <div>🌬 {weather.wind} km/h</div>
                <div>📊 {weather.pressure}</div>
                <div>👁 {weather.visibility} km</div>
              </div>
            </div>
          )}

          {/* RIGHT */}
          <div className="space-y-4">
            {/* CHART */}
            <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-4">
              <h3 className="text-white mb-2">Hourly forecast</h3>

              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={chartData}>
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Tooltip />
                  <Line
                    dataKey="temp"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* HOURLY */}
            <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-4 flex gap-3 overflow-x-auto">
              {forecast.map((item, i) => (
                <div key={i} className="min-w-[70px] text-center text-white">
                  <p className="text-xs">
                    {new Date(item.dt_txt).getHours()}:00
                  </p>
                  <p className="font-bold">{Math.round(item.main.temp)}°</p>
                </div>
              ))}
            </div>

            {/* BOTTOM */}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full items-stretch">
            {/* WEEKLY */}
            <div className="w-full bg-white/10 backdrop-blur-xl rounded-2xl p-5 text-white border border-white/20 shadow-lg">
              <h3 className="mb-4 font-semibold text-lg flex items-center gap-2">
                📅 7 Kunlik Forecast
              </h3>

              <div className="w-full flex gap-4 overflow-x-auto pb-2">
                {weekly.map((item, i) => (
                  <div
                    key={i}
                    className="min-w-[110px] flex-shrink-0 bg-white/10 rounded-xl p-4 text-center hover:bg-white/20 transition-all duration-300"
                  >
                    <p className="text-xs opacity-70">
                      {new Date(item.dt_txt).toLocaleDateString('en-US', {
                        weekday: 'short',
                      })}
                    </p>

                    <p className="text-2xl font-bold mt-2">
                      {Math.round(item.main.temp)}°
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI */}
            <div className="w-full bg-white/10 backdrop-blur-xl rounded-2xl p-5 text-white border border-white/20 shadow-lg flex flex-col justify-between">
              <h3 className="mb-4 font-semibold text-lg flex items-center gap-2">
                🤖 AI Tavsiya
              </h3>

              <div className="w-full bg-white/10 rounded-xl p-4 text-sm leading-relaxed">
                {getAdvice()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
