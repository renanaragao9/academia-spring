import "server-only";

import { cacheLife } from "next/cache";

import { findCity, toWeather, type Forecast, type Weather } from "@/features/weather/utils/weather";

const IBGE = "https://servicodados.ibge.gov.br/api";
const FORECAST = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
const TIMEOUT_MS = 5_000;

interface Position {
  latitude: number;
  longitude: number;
}

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "gym-panel/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Serviço de clima respondeu ${response.status}.`);

  return (await response.json()) as T;
}

async function findPosition(city: string, state: string): Promise<Position | null> {
  "use cache";
  cacheLife("max");

  const found = findCity(await request<{ id: number; nome: string }[]>(`${IBGE}/v1/localidades/estados/${state}/municipios`), city);
  if (!found) return null;

  const [{ centroide }] = await request<{ centroide: Position }[]>(`${IBGE}/v3/malhas/municipios/${found.id}/metadados`);

  return { latitude: Number(centroide.latitude.toFixed(2)), longitude: Number(centroide.longitude.toFixed(2)) };
}

async function findWeather(latitude: number, longitude: number): Promise<Weather> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });

  return toWeather(await request<Forecast>(`${FORECAST}?lat=${latitude}&lon=${longitude}`));
}

export async function getWeather(city: string, state: string): Promise<Weather | null> {
  try {
    const position = await findPosition(city, state);

    return position && (await findWeather(position.latitude, position.longitude));
  } catch {
    return null;
  }
}
