import { usePreviewRouter } from "./preview-router";

export function usePathname(): string {
  return usePreviewRouter().pathname;
}
