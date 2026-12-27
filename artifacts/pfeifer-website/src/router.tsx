import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const pagesPreview = import.meta.env.BASE_URL.replace(/\/$/, "") === "/pfeifer-com";
  let firstRender = true;
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    trailingSlash: "always",
    // Pages arrive pre-built and can be scrolled before the app starts. On that
    // first render, leave visitors where they are instead of jumping to the top.
    scrollRestoration: () => {
      const alreadyScrolled = firstRender && typeof window !== "undefined" && window.scrollY > 0;
      firstRender = false;
      return !alreadyScrolled;
    },
    ...(pagesPreview ? { basepath: "/pfeifer-com" } : {}),
  });
}
