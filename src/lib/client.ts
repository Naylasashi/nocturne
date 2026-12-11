export type ToastTone = "success" | "error" | "info";

export interface ToastDetail {
  message: string;
  tone?: ToastTone;
}

export function notify(message: string, tone: ToastTone = "success") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastDetail>("nocturne:toast", {
      detail: { message, tone },
    }),
  );
}
