import "server-only";

import { filterStudents } from "@/features/student/utils/studentDisplay";
import type { Student } from "@/features/student/types/studentTypes";
import { apiServer } from "@/lib/api/server";

export async function getStudents({ search }: { search: string }): Promise<Student[]> {
  const found = filterStudents(await apiServer<Student[]>("students"), search);
  return found;
}
