import { STATES } from "@/lib/cep";
import { normalize } from "@/lib/search";

export type WeatherKind = "clear" | "partly" | "cloudy" | "fog" | "rain" | "storm" | "snow";

export interface Weather {
  temperature: number;
  humidity: number;
  windKmh: number;
  kind: WeatherKind;
  isNight: boolean;
}

export interface Forecast {
  properties: {
    timeseries: {
      data: {
        instant: { details: { air_temperature: number; relative_humidity: number; wind_speed: number } };
        next_1_hours?: { summary: { symbol_code: string } };
        next_6_hours?: { summary: { symbol_code: string } };
      };
    }[];
  };
}

const LABELS: Record<WeatherKind, string> = {
  clear: "Céu limpo",
  partly: "Parcialmente nublado",
  cloudy: "Nublado",
  fog: "Neblina",
  rain: "Chuva",
  storm: "Trovoadas",
  snow: "Neve",
};

export const weatherLabel = (kind: WeatherKind) => LABELS[kind];

export function weatherKind(symbol: string): WeatherKind {
  if (symbol.includes("thunder")) return "storm";
  if (symbol.includes("snow") || symbol.includes("sleet")) return "snow";
  if (symbol.includes("rain")) return "rain";
  if (symbol.startsWith("fog")) return "fog";
  if (symbol.startsWith("clearsky")) return "clear";
  if (symbol.startsWith("fair") || symbol.startsWith("partlycloudy")) return "partly";

  return "cloudy";
}

export function toWeather(forecast: Forecast): Weather {
  const { instant, next_1_hours: nextHour, next_6_hours: nextHours } = forecast.properties.timeseries[0].data;
  const symbol = (nextHour ?? nextHours)?.summary.symbol_code ?? "cloudy";

  return {
    temperature: Math.round(instant.details.air_temperature),
    humidity: Math.round(instant.details.relative_humidity),
    windKmh: Math.round(instant.details.wind_speed * 3.6),
    kind: weatherKind(symbol),
    isNight: symbol.endsWith("_night"),
  };
}

export function toPlace(city: string | null, state: string | null): { city: string; state: string } | null {
  const place = { city: city?.trim() ?? "", state: state?.trim().toUpperCase() ?? "" };

  return place.city && STATES.includes(place.state) ? place : null;
}

export function findCity<T extends { nome: string }>(cities: readonly T[], name: string): T | undefined {
  const key = (value: string) => normalize(value).replace(/[^a-z0-9]/g, "");

  return cities.find((city) => key(city.nome) === key(name));
}
