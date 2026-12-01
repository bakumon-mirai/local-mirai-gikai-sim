/**
 * シミュレーター用のデフォルト自治体設定（すべて汎用サンプル値）
 */
export const siteConfig = {
  siteName: "みらい議会＠サンプル市",
  cityName: "サンプル市",
  councilName: "サンプル市議会",
  residentTerm: "市民",
  homeLayout: "archive" as "bills" | "archive",
  executiveTitle: "市長",
  executiveName: "" as string,
  governmentTerm: "市政",
  regularSessionMonths: [3, 6, 9, 12] as readonly number[],
  features: {
    bills: true as boolean,
    showFactionStances: true as boolean,
    generalQuestions: true as boolean,
    committeeMinutes: true as boolean,
    pressConferences: true as boolean,
    search: true as boolean,
    aiChat: false as boolean,
    aiInterview: false as boolean,
    showTeamMiraiSection: false as boolean,
  },
} as const;
