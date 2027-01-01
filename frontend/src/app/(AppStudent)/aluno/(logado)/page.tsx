import { Suspense } from "react";

import { HomeScreen } from "@/features/AppStudent/components/HomeScreen";
import { getAppStudent } from "@/features/AppStudent/server/appStudentServer";
import { CityWeather } from "@/features/weather/components/CityWeather";

export const metadata = { title: "Início" };

async function AcademyWeather() {
  const data = await getAppStudent();

  return data && <CityWeather city={data.company.city} state={data.company.state} />;
}

export default function Page() {
  return (
    <HomeScreen
      weather={
        <Suspense fallback={null}>
          <AcademyWeather />
        </Suspense>
      }
    />
  );
}
