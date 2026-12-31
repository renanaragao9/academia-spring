"use client";

import { useEffect, useState } from "react";

import { HealthAlert } from "@/features/student/components/HealthAlert";
import { studentService } from "@/features/student/services/studentService";

export function SelectedStudentHealth({ studentId }: { studentId: string }) {
  const [loaded, setLoaded] = useState<{ studentId: string; restrictions: string | null } | null>(null);

  useEffect(() => {
    if (!studentId) return;

    let active = true;
    studentService
      .health(Number(studentId))
      .then(({ restrictions }) => active && setLoaded({ studentId, restrictions }))
      .catch(() => active && setLoaded(null));

    return () => {
      active = false;
    };
  }, [studentId]);

  return loaded?.studentId === studentId && loaded.restrictions ? <HealthAlert text={loaded.restrictions} /> : null;
}
