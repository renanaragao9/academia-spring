import "server-only";

import { filterStudents } from "@/features/student/utils/studentDisplay";
import type { Student } from "@/features/student/types/studentTypes";
import { apiServer } from "@/lib/api/server";
import type { ApiPage } from "@/lib/api/types";

const PER_PAGE = 15;

export async function getStudents({ page, search }: { page: number; search: string }): Promise<ApiPage<Student>> {
  const found = filterStudents(await apiServer<Student[]>("students"), search);
  const lastPage = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, lastPage);
  const from = (current - 1) * PER_PAGE;
  const data = found.slice(from, from + PER_PAGE);

  return {
    data,
    meta: { current_page: current, last_page: lastPage, per_page: PER_PAGE, total: found.length, from: data.length ? from + 1 : null, to: data.length ? from + data.length : null },
  };
}
