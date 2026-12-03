import { type ReactNode, createContext, useContext } from "react";

export type PreviewPageKey =
  | "home"
  | "bills"
  | "bill-detail"
  | "questions"
  | "question-detail"
  | "committees"
  | "committee-detail"
  | "committee-transcript"
  | "press-conferences"
  | "press-conference-detail"
  | "members"
  | "member-detail"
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
  "question-detail": "/questions/gq-1",
  committees: "/committees",
  "committee-detail": "/committees/somu/cm-1",
  "committee-transcript": "/committees/somu/cm-1/transcript",
  "press-conferences": "/press-conferences",
  "press-conference-detail": "/press-conferences/2026-08-25",
  members: "/members",
  "member-detail": "/members/yamada-taro",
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

  if (pathname.startsWith("/questions/")) {
    const questionId =
      pathname.slice("/questions/".length).split("/")[0] || undefined;
    return {
      page: "question-detail",
      pathname,
      itemId: questionId,
    };
  }

  if (
    pathname === "/questions" ||
    /^\/sessions\/[^/]+\/questions(\/|$)/.test(pathname)
  ) {
    return { page: "questions", pathname: "/questions" };
  }

  if (pathname.startsWith("/committees/")) {
    const segments = pathname
      .slice("/committees/".length)
      .split("/")
      .filter(Boolean);
    if (segments.length >= 3 && segments[2] === "transcript") {
      return {
        page: "committee-transcript",
        pathname,
        itemId: segments[1],
      };
    }
    if (segments.length >= 2) {
      return {
        page: "committee-detail",
        pathname,
        itemId: segments[1],
      };
    }
    return { page: "committees", pathname: "/committees", itemId: segments[0] };
  }

  if (pathname === "/committees") {
    return { page: "committees", pathname: "/committees" };
  }

  if (pathname.startsWith("/press-conferences/")) {
    const slug =
      pathname.slice("/press-conferences/".length).split("/")[0] || undefined;
    return {
      page: "press-conference-detail",
      pathname,
      itemId: slug,
    };
  }

  if (pathname === "/press-conferences") {
    return { page: "press-conferences", pathname: "/press-conferences" };
  }

  if (pathname.startsWith("/members/")) {
    const slug =
      pathname.slice("/members/".length).split("/")[0] || undefined;
    return {
      page: "member-detail",
      pathname,
      itemId: slug,
    };
  }

  if (pathname === "/members") {
    return { page: "members", pathname: "/members" };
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
