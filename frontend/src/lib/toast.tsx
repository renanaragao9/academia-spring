import { toast as sonner } from "sonner";

import { Popup, type PopupContent, type PopupTone } from "@/components/Popup";

interface ToastOptions extends PopupContent {
  id?: string;
}

const show =
  (tone: PopupTone) =>
  (title: string, { id, ...content }: ToastOptions = {}) =>
    sonner.custom((toastId) => <Popup tone={tone} title={title} {...content} onClose={() => sonner.dismiss(toastId)} />, { id });

export const toast = { success: show("success"), error: show("error"), warning: show("warning"), info: show("info") };
