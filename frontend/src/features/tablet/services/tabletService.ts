import type { PublicCompany } from "@/features/landing/types/landingTypes";
import type { TabletStudent } from "@/features/tablet/types/tabletTypes";
import { TABLET_BFF } from "@/features/tablet/utils/tablet";
import { api } from "@/lib/api/client";
import { buildInit, unwrap, type ApiRequestInit } from "@/lib/api/request";

const tabletApi = async <T>(path: string, init: ApiRequestInit = {}) => unwrap<T>(await fetch(`${TABLET_BFF}/${path}`, { ...buildInit(init), credentials: "same-origin" }));

export const tabletService = {
  home: () => tabletApi<PublicCompany>("home"),
  enter: (code: string, birthDate: string) => tabletApi<TabletStudent>("session", { method: "POST", json: { code, birthDate } }),
  leave: () => tabletApi<null>("session", { method: "DELETE" }),
  uploadPhoto: (file: File) => {
    const body = new FormData();
    body.append("file", file);

    return tabletApi<TabletStudent>("photo", { method: "POST", body });
  },
  checkIn: () => tabletApi<TabletStudent>("check-in", { method: "POST" }),
};

export const tabletDeviceService = {
  activate: async (name: string, keepSession: boolean) => unwrap<null>(await fetch("/totem/ativar", buildInit({ method: "POST", json: { name, keepSession } }))),
  remove: (id: number) => api<null>(`configurations/tablets/${id}`, { method: "DELETE" }),
};
