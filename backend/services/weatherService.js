import axios from 'axios';

export async function getWeather() {
  const res = await axios.get(
    'https://api.open-meteo.com/v1/forecast?latitude=19.07&longitude=72.87&current_weather=true'
  );

  return {
    temperature: res.data.current_weather.temperature,
    windspeed: res.data.current_weather.windspeed
  };
}