"use client";

import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSun, Moon, Snowflake, Sun, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { weatherLabel, type Weather, type WeatherKind } from "@/features/weather/utils/weather";

const ICONS: Record<WeatherKind, { day: LucideIcon; night: LucideIcon }> = {
  clear: { day: Sun, night: Moon },
  partly: { day: CloudSun, night: CloudMoon },
  cloudy: { day: Cloud, night: Cloud },
  fog: { day: CloudFog, night: CloudFog },
  rain: { day: CloudRain, night: CloudRain },
  storm: { day: CloudLightning, night: CloudLightning },
  snow: { day: Snowflake, night: Snowflake },
};

export function WeatherBadge({ weather, city, state }: { weather: Weather; city: string; state: string }) {
  const Icon = ICONS[weather.kind][weather.isNight ? "night" : "day"];
  const label = weatherLabel(weather.kind);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="shrink-0 cursor-pointer gap-1.5 px-2 font-normal" aria-label={`Clima em ${city}/${state}: ${weather.temperature}°C, ${label}`}>
          <Icon className="size-4 text-brand" aria-hidden="true" />
          <span className="font-medium">{weather.temperature}°C</span>
          <span className="hidden text-muted-foreground md:inline">
            {city}/{state}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60">
        <div className="flex items-center gap-3">
          <Icon className="size-8 shrink-0 text-brand" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-lg font-semibold">{weather.temperature}°C</p>
            <p className="text-muted-foreground">{label}</p>
          </div>
        </div>
        <p className="font-medium">
          {city}/{state}
        </p>
        <p className="text-muted-foreground">
          Umidade {weather.humidity}% · Vento {weather.windKmh} km/h
        </p>
        <p className="border-t pt-2 text-xs text-muted-foreground">
          Dados adaptados de{" "}
          <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            MET Norway
          </a>{" "}
          (
          <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            CC BY 4.0
          </a>
          )
        </p>
      </PopoverContent>
    </Popover>
  );
}
