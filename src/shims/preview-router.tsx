import { type ReactNode, createContext, useContext } from "react";

export type PreviewPageKey =
  | "home"
  | "bills"
  | "bill-detail"
  | "questions"
  | "committees"
  | "press-conferences"
  | "search";

export type PreviewRouteTarget = {
  page: PreviewPageKey;
  pathname: string;
  itemId?: string;
  searchQuery?: string;
};

export const PREVIEW_PAGE_DEFAULT_PATH: Record<PreviewPageKey, string> = {
  home: "/",
  bills: "/bills",
  "bill-detail": "/bills/featured-1",
  questions: "/questions",
  committees: "/committees",
  "press-conferences": "/press-conferences",
  search: "/search",
};

export function resolvePreviewHref(href: string): PreviewRouteTarget {
  const [rawPath = "/", rawQuery = ""] = href.split("?");
  const pathname = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const query = new URLSearchParams(rawQuery);

  if (pathname === "/" || pathname === "") {
    return { page: "home", pathname: "/" };
  }

  if (pathname === "/search" || pathname.startsWith("/search/")) {
    return {
      page: "search",
      pathname: "/search",
      searchQuery: query.get("q") ?? "",
    };
  }

  if (pathname.startsWith("/bills/")) {
    const billId = pathname.slice("/bills/".length).split("/")[0] || undefined;
    return {
      page: "bill-detail",
      pathname,
      itemId: billId,
    };
  }

  if (
    pathname === "/bills" ||
    pathname === "/sessions" ||
    /^\/sessions\/[^/]+\/bills(\/|$)/.test(pathname)
  ) {
    return { page: "bills", pathname: "/bills" };
  }

  if (
    pathname === "/questions" ||
    pathname.startsWith("/questions/") ||
    /^\/sessions\/[^/]+\/questions(\/|$)/.test(pathname)
  ) {
    const questionId = pathname.startsWith("/questions/")
      ? pathname.slice("/questions/".length).split("/")[0] || undefined
      : undefined;
    return { page: "questions", pathname: "/questions", itemId: questionId };
  }

  if (pathname === "/committees" || pathname.startsWith("/committees/")) {
    const slug = pathname.startsWith("/committees/")
      ? pathname.slice("/committees/".length).split("/")[0] || undefined
      : undefined;
    return { page: "committees", pathname: "/committees", itemId: slug };
  }

  if (
    pathname === "/press-conferences" ||
    pathname.startsWith("/press-conferences/")
  ) {
    const slug = pathname.startsWith("/press-conferences/")
      ? pathname.slice("/press-conferences/".length).split("/")[0] || undefined
      : undefined;
    return {
      page: "press-conferences",
      pathname: "/press-conferences",
      itemId: slug,
    };
  }

  return { page: "home", pathname: "/" };
}

type PreviewRouterContextValue = {
  pathname: string;
  navigate: (href: string) => void;
};

const PreviewRouterContext = createContext<PreviewRouterContextValue>({
  pathname: "/",
  navigate: () => {},
});

export function PreviewRouterProvider({
  pathname,
  onNavigate,
  children,
}: {
  pathname: string;
  onNavigate: (target: PreviewRouteTarget) => void;
  children: ReactNode;
}) {
  return (
    <PreviewRouterContext.Provider
      value={{
        pathname,
        navigate: (href) => onNavigate(resolvePreviewHref(href)),
      }}
    >
      {children}
    </PreviewRouterContext.Provider>
  );
}

export function usePreviewRouter() {
  return useContext(PreviewRouterContext);
}
