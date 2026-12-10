import "server-only";

import type { Configuration } from "@/features/configuration/types/configurationTypes";
import { apiServer } from "@/lib/api/server";

export async function getConfiguration(): Promise<Configuration | null> {
  return (await apiServer<Configuration[]>("configurations"))[0] ?? null;
}
