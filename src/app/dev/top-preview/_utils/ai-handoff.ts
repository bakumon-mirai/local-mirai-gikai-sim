export type DesignCatalogChoices = {
  billDetailStyle: "standard" | "compact";
  questionDetailStyle: "chat" | "card";
  committeesListStyle: "archive" | "filter";
  committeeDetailStyle: "standard" | "simple";
  pressDetailStyle: "standard" | "simple";
};

export const DEFAULT_DESIGN_CATALOG_CHOICES: DesignCatalogChoices = {
  billDetailStyle: "standard",
  questionDetailStyle: "chat",
  committeesListStyle: "archive",
  committeeDetailStyle: "standard",
  pressDetailStyle: "standard",
};

export function getNonDefaultDesignNotes(
  choices: DesignCatalogChoices
): string[] {
  const notes: string[] = [];
  if (choices.billDetailStyle === "compact") {
    notes.push("議案詳細: コンパクトカード案");
  }
  if (choices.questionDetailStyle === "card") {
    notes.push("一般質問詳細: カード形式（Q&Aまとめ）");
  }
  if (choices.committeesListStyle === "filter") {
    notes.push("委員会一覧: フィルター一覧型");
  }
  if (choices.committeeDetailStyle === "simple") {
    notes.push("委員会詳細: シンプル案");
  }
  if (choices.pressDetailStyle === "simple") {
    notes.push("首長記者会見詳細: シンプル一覧案");
  }
  return notes;
}

export function buildAiHandoffPrompt(params: {
  configSnippet: string;
  shareUrl: string;
  designChoices: DesignCatalogChoices;
}): string {
  const designNotes = getNonDefaultDesignNotes(params.designChoices);
  const lines: string[] = [
    "以下の構成で地域版をセットアップ・反映してください。",
    "",
    `- プレビューURL: ${params.shareUrl}`,
    "",
    "### `web/src/config/site.config.ts` への反映内容",
    "```ts",
    params.configSnippet,
    "```",
  ];

  if (designNotes.length > 0) {
    lines.push(
      "",
      "### 画面デザインで選んだ補足（標準と異なるもののみ）",
      ...designNotes.map((note) => `- ${note}`)
    );
  }

  return lines.join("\n");
}
