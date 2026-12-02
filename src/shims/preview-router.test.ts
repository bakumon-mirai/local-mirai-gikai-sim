import { describe, expect, it } from "vitest";
import { resolvePreviewHref } from "./preview-router";

describe("resolvePreviewHref", () => {
  it("ルートパスを home に解決する", () => {
    expect(resolvePreviewHref("/")).toEqual({ page: "home", pathname: "/" });
  });

  it("議案一覧・定例会議案パスを bills に解決する", () => {
    expect(resolvePreviewHref("/bills").page).toBe("bills");
    expect(resolvePreviewHref("/sessions").page).toBe("bills");
    expect(resolvePreviewHref("/sessions/r8-09/bills").page).toBe("bills");
  });

  it("議案詳細パスから billId を抽出して bill-detail に解決する", () => {
    expect(resolvePreviewHref("/bills/featured-2")).toEqual({
      page: "bill-detail",
      pathname: "/bills/featured-2",
      itemId: "featured-2",
    });
  });

  it("一般質問・委員会・記者会見パスを各ページに解決する", () => {
    expect(resolvePreviewHref("/questions").page).toBe("questions");
    expect(resolvePreviewHref("/sessions/r8-09/questions").page).toBe(
      "questions"
    );
    expect(resolvePreviewHref("/committees/soumu/m-1")).toEqual({
      page: "committees",
      pathname: "/committees",
      itemId: "soumu",
    });
    expect(resolvePreviewHref("/press-conferences/2026-08-20")).toEqual({
      page: "press-conferences",
      pathname: "/press-conferences",
      itemId: "2026-08-20",
    });
  });

  it("検索パスからクエリ q を抽出して search に解決する", () => {
    expect(resolvePreviewHref("/search?q=%E5%AD%90%E8%82%B2%E3%81%A6")).toEqual({
      page: "search",
      pathname: "/search",
      searchQuery: "子育て",
    });
  });
});
