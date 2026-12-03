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

  it("一般質問・委員会・記者会見の一覧と詳細パスをそれぞれ解決する", () => {
    expect(resolvePreviewHref("/questions").page).toBe("questions");
    expect(resolvePreviewHref("/sessions/r8-09/questions").page).toBe(
      "questions"
    );
    expect(resolvePreviewHref("/questions/gq-1")).toEqual({
      page: "question-detail",
      pathname: "/questions/gq-1",
      itemId: "gq-1",
    });
    expect(resolvePreviewHref("/committees").page).toBe("committees");
    expect(resolvePreviewHref("/committees/somu/cm-1")).toEqual({
      page: "committee-detail",
      pathname: "/committees/somu/cm-1",
      itemId: "cm-1",
    });
    expect(resolvePreviewHref("/committees/somu/cm-1/transcript")).toEqual({
      page: "committee-transcript",
      pathname: "/committees/somu/cm-1/transcript",
      itemId: "cm-1",
    });
    expect(resolvePreviewHref("/press-conferences").page).toBe(
      "press-conferences"
    );
    expect(resolvePreviewHref("/press-conferences/2026-08-25")).toEqual({
      page: "press-conference-detail",
      pathname: "/press-conferences/2026-08-25",
      itemId: "2026-08-25",
    });
    expect(resolvePreviewHref("/members").page).toBe("members");
    expect(resolvePreviewHref("/members/yamada-taro")).toEqual({
      page: "member-detail",
      pathname: "/members/yamada-taro",
      itemId: "yamada-taro",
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
