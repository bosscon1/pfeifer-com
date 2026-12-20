export const ADMIN_TOAST_EVENT = "pfeifer:admin-toast";

export type AdminToastPayload = {
  id: string;
  message: string;
};

export function showAdminToast(message: string): void {
  if (typeof window === "undefined") return;
  const trimmed = message.trim();
  if (!trimmed) return;
  window.dispatchEvent(
    new CustomEvent<AdminToastPayload>(ADMIN_TOAST_EVENT, {
      detail: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        message: trimmed,
      },
    }),
  );
}
