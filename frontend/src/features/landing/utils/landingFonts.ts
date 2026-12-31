import { Montserrat, Nunito, Oswald, Poppins } from "next/font/google";

import type { LandingFont } from "@/features/landing/types/landingTypes";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false });
const montserrat = Montserrat({ subsets: ["latin"], preload: false });
const nunito = Nunito({ subsets: ["latin"], preload: false });
const oswald = Oswald({ subsets: ["latin"], preload: false });

export const LANDING_FONTS: Record<LandingFont, { label: string; family: string | undefined }> = {
  geist: { label: "Padrão", family: undefined },
  poppins: { label: "Poppins", family: poppins.style.fontFamily },
  montserrat: { label: "Montserrat", family: montserrat.style.fontFamily },
  nunito: { label: "Nunito", family: nunito.style.fontFamily },
  oswald: { label: "Oswald", family: oswald.style.fontFamily },
};
