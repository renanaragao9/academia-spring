"use client";

import { usePathname } from "next/navigation";

import { useActivity } from "@/features/usage/hooks/useActivity";
import { appStudentTracker, type StudentTracker } from "@/features/usage/services/studentTracker";
import { studentClickSelector, studentScreenName } from "@/features/usage/utils/usage";

const MAX_LABEL = 40;

export function StudentUsageTracker({ tracker, screen }: { tracker: StudentTracker; screen: string }) {
  useActivity({
    screen,
    selector: studentClickSelector,
    onView: (name) => tracker.event({ type: "VIEW", screen: name, seconds: 0 }),
    onClick: (name, label) => {
      if (label.length <= MAX_LABEL) tracker.event({ type: "CLICK", screen: name, label, seconds: 0 });
    },
    onTime: (name, seconds) => tracker.event({ type: "TIME", screen: name, seconds }),
    onFlush: () => void tracker.flush(),
    onHide: tracker.pause,
  });

  return null;
}

export function AppStudentUsageTracker() {
  return <StudentUsageTracker tracker={appStudentTracker} screen={studentScreenName(usePathname())} />;
}
