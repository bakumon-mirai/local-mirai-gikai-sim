import { describe, expect, it } from "vitest";
import {
  DEFAULT_DESIGN_CATALOG_CHOICES,
  buildAiHandoffPrompt,
  getNonDefaultDesignNotes,
} from "./ai-handoff";

describe("ai-handoff", () => {
  it("既定のデザイン選択時は補足メモが空になり、補足セクションを省略する", () => {
    expect(getNonDefaultDesignNotes(DEFAULT_DESIGN_CATALOG_CHOICES)).toEqual(
      []
    );
    const prompt = buildAiHandoffPrompt({
      configSnippet: 'homeLayout: "archive" as "bills" | "archive",',
      shareUrl: "https://example.com/?layout=archive",
      designChoices: DEFAULT_DESIGN_CATALOG_CHOICES,
    });
    expect(prompt).toContain("プレビューURL: https://example.com/?layout=archive");
    expect(prompt).toContain("```ts");
    expect(prompt).not.toContain("画面デザインで選んだ補足");
  });

  it("標準と異なるデザイン案を選んだ項目だけ補足セクションへ出力する", () => {
    const prompt = buildAiHandoffPrompt({
      configSnippet: 'homeLayout: "bills" as "bills" | "archive",',
      shareUrl: "https://example.com/?layout=bills",
      designChoices: {
        ...DEFAULT_DESIGN_CATALOG_CHOICES,
        billDetailStyle: "compact",
        pressDetailStyle: "simple",
      },
    });
    expect(prompt).toContain("### 画面デザインで選んだ補足（標準と異なるもののみ）");
    expect(prompt).toContain("- 議案詳細: コンパクトカード案");
    expect(prompt).toContain("- 首長記者会見詳細: シンプル一覧案");
    expect(prompt).not.toContain("委員会詳細");
  });
});
