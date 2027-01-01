import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AppStudentHeader } from "@/features/AppStudent/components/AppStudentHeader";
import { AppStudentMain } from "@/features/AppStudent/components/AppStudentMain";
import { AppStudentNav } from "@/features/AppStudent/components/AppStudentNav";
import { AppStudentProvider } from "@/features/AppStudent/components/AppStudentProvider";
import { getAppStudent } from "@/features/AppStudent/server/appStudentServer";
import { APP_STUDENT_LOGIN } from "@/features/AppStudent/utils/appStudentPaths";
import { BrandStyle } from "@/features/panel/components/BrandStyle";
import { AppStudentUsageTracker } from "@/features/usage/components/StudentUsageTracker";
import { brandCss } from "@/lib/brandTheme";
import { brazilTodayIso } from "@/lib/dates";

export const metadata = { robots: { index: false, follow: false } };

async function AppStudentFrame({ children }: { children: ReactNode }) {
  await connection();
  const data = await getAppStudent();
  if (!data) redirect(APP_STUDENT_LOGIN);
  const css = brandCss(data.company.settings.color ?? data.company.primaryColor);

  return (
    <AppStudentProvider data={data} today={brazilTodayIso(new Date())}>
      {css && <BrandStyle css={css} />}
      <AppStudentUsageTracker />
      <AppStudentHeader />
      <AppStudentMain>{children}</AppStudentMain>
      <AppStudentNav />
    </AppStudentProvider>
  );
}

function AppStudentSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-5">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export default function AppStudentLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppStudentSkeleton />}>
      <AppStudentFrame>{children}</AppStudentFrame>
    </Suspense>
  );
}
