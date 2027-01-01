"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type CSSProperties } from "react";

import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { LANDING_FONTS } from "@/features/landing/utils/landingFonts";
import { IdentifyScreen } from "@/features/tablet/components/IdentifyScreen";
import { IdleGuard } from "@/features/tablet/components/IdleGuard";
import { PlansScreen } from "@/features/tablet/components/PlansScreen";
import { StartScreen } from "@/features/tablet/components/StartScreen";
import { StudentArea } from "@/features/tablet/components/StudentArea";
import { TabletHeader } from "@/features/tablet/components/TabletHeader";
import { tabletService } from "@/features/tablet/services/tabletService";
import type { TabletStudent } from "@/features/tablet/types/tabletTypes";
import { useWakeLock } from "@/features/tablet/utils/useWakeLock";
import { tabletTracker } from "@/features/usage/services/studentTracker";
import { ApiError } from "@/lib/api/errors";
import { brandThemes } from "@/lib/brandTheme";
import { brazilTodayIso } from "@/lib/dates";
import { toast } from "@/lib/toast";

type Screen = { name: "start" } | { name: "identify" } | { name: "plans" } | { name: "student"; student: TabletStudent; today: string };

const REFRESH_MS = 10 * 60 * 1000;
const FAMILY = LANDING_FONTS.montserrat.family;

export function TabletApp({ initialCompany }: { initialCompany: PublicCompany }) {
  const router = useRouter();
  const [company, setCompany] = useState(initialCompany);
  const [screen, setScreen] = useState<Screen>({ name: "start" });
  const [isResting, setIsResting] = useState(false);
  const theme = brandThemes(company.settings.color ?? company.primaryColor)?.dark;
  const isStart = screen.name === "start";

  useWakeLock();

  const refreshHome = useCallback(async () => {
    try {
      setCompany(await tabletService.home());
    } catch (caught) {
      if (caught instanceof ApiError && caught.isUnauthenticated) router.refresh();
    }
  }, [router]);

  useEffect(() => {
    void tabletService.leave().catch(() => null);
  }, []);

  useEffect(() => {
    if (!isStart) return;
    const timer = setInterval(() => void refreshHome(), REFRESH_MS);

    return () => clearInterval(timer);
  }, [isStart, refreshHome]);

  const goToStart = useCallback(() => {
    setScreen({ name: "start" });
    setIsResting(false);
    tabletTracker.pause();
    void tabletTracker
      .flush()
      .then(tabletService.leave)
      .catch(() => null)
      .then(refreshHome);
  }, [refreshHome]);

  const showStudent = (student: TabletStudent) => setScreen({ name: "student", student, today: brazilTodayIso(new Date()) });

  async function updateStudent(action: () => Promise<TabletStudent>, failure: string): Promise<boolean> {
    try {
      const student = await action();
      setScreen((current) => (current.name === "student" ? { ...current, student } : current));

      return true;
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : failure);
      if (caught instanceof ApiError && [401, 403].includes(caught.status)) goToStart();

      return false;
    }
  }

  const checkIn = () => updateStudent(tabletService.checkIn, "Não foi possível fazer o check-in. Tente de novo.");
  const savePhoto = (file: File) => updateStudent(() => tabletService.uploadPhoto(file), "Não foi possível salvar a foto. Tente de novo.");

  return (
    <div className="dark flex h-dvh flex-col overflow-hidden bg-background text-foreground select-none" style={{ ...theme, colorScheme: "dark", fontFamily: FAMILY, "--font-geist-sans": FAMILY } as CSSProperties}>
      {screen.name === "start" && <StartScreen company={company} onEnter={() => setScreen({ name: "identify" })} onPlans={() => setScreen({ name: "plans" })} />}
      {screen.name === "identify" && <IdentifyScreen company={company} onBack={goToStart} onIdentified={showStudent} />}
      {screen.name === "plans" && (
        <>
          <TabletHeader company={company} onBack={goToStart} />
          <main className="flex-1 overflow-y-auto px-6 pb-6 lg:px-10">
            <PlansScreen company={company} currentPlanId={null} />
          </main>
        </>
      )}
      {screen.name === "student" && <StudentArea company={company} student={screen.student} today={screen.today} onCheckIn={checkIn} onPhoto={savePhoto} onExit={goToStart} onRestingChange={setIsResting} />}
      {!isStart && <IdleGuard isPaused={isResting} onExpire={goToStart} />}
    </div>
  );
}
