import { WeatherBadge } from "@/features/weather/components/WeatherBadge";
import { getWeather } from "@/features/weather/server/weatherServer";
import { toPlace } from "@/features/weather/utils/weather";

export async function CityWeather({ city, state }: { city: string | null; state: string | null }) {
  const place = toPlace(city, state);
  const weather = place && (await getWeather(place.city, place.state));

  return place && weather ? <WeatherBadge weather={weather} city={place.city} state={place.state} /> : null;
}
