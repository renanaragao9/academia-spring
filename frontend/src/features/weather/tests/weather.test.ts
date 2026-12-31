import { describe, expect, it } from "vitest";

import { findCity, toPlace, toWeather, weatherKind } from "@/features/weather/utils/weather";

describe("weather", () => {
  it("classifica os símbolos da previsão", () => {
    expect(["clearsky_day", "fair_night", "partlycloudy_day", "cloudy", "fog", "lightrainshowers_day", "heavyrainandthunder", "sleet"].map(weatherKind)).toEqual(["clear", "partly", "partly", "cloudy", "fog", "rain", "storm", "snow"]);
  });

  it("converte a previsão atual", () => {
    const data = { instant: { details: { air_temperature: 28.7, relative_humidity: 72.2, wind_speed: 6.8 } }, next_1_hours: { summary: { symbol_code: "clearsky_night" } } };
    expect(toWeather({ properties: { timeseries: [{ data }] } })).toEqual({ temperature: 29, humidity: 72, windKmh: 24, kind: "clear", isNight: true });
  });

  it("aceita só cidade com UF válida", () => {
    expect(toPlace(" Fortaleza ", "ce")).toEqual({ city: "Fortaleza", state: "CE" });
    expect(toPlace("Fortaleza", "XX")).toBeNull();
    expect(toPlace(null, "CE")).toBeNull();
  });

  it("encontra a cidade sem depender de acento", () => {
    const cities = [{ nome: "São Paulo" }, { nome: "Santa Bárbara d'Oeste" }];
    expect(findCity(cities, "sao paulo")).toBe(cities[0]);
    expect(findCity(cities, "Santa Barbara D Oeste")).toBe(cities[1]);
    expect(findCity(cities, "São")).toBeUndefined();
  });
});
