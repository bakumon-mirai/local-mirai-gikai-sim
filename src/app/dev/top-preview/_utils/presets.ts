import type {
  FeatureState,
  HomeLayoutOption,
  SessionStateOption,
  StanceGranularityOption,
} from "./url-state";

export type LayoutPresetKey = "bills-tier2" | "archive-full" | "archive-town";

export type LayoutPresetResult = {
  homeLayout: HomeLayoutOption;
  sessionState: SessionStateOption;
  stanceGranularity: StanceGranularityOption;
  features: FeatureState;
};

/**
 * 画面構成プリセットを適用するための純粋関数。
 * 自治体タイプ（city/town/pref）や選挙区有無（hasDistricts）は自治体固有の事実のため、
 * プリセット適用では上書きせず現在の選択を維持する。
 */
export function getLayoutPresetConfig(
  preset: LayoutPresetKey
): LayoutPresetResult {
  if (preset === "bills-tier2") {
    return {
      homeLayout: "bills",
      sessionState: "closed",
      stanceGranularity: "faction",
      features: {
        bills: true,
        featuredBills: true,
        showFactionStances: true,
        billDiscussions: true,
        generalQuestions: true,
        committeeMinutes: false,
        pressConferences: false,
        members: true,
        search: true,
        aiChat: true,
      },
    };
  }

  if (preset === "archive-full") {
    return {
      homeLayout: "archive",
      sessionState: "closed",
      stanceGranularity: "faction",
      features: {
        bills: true,
        featuredBills: true,
        showFactionStances: true,
        billDiscussions: true,
        generalQuestions: true,
        committeeMinutes: true,
        pressConferences: true,
        members: true,
        search: true,
        aiChat: false,
      },
    };
  }

  return {
    homeLayout: "archive",
    sessionState: "closed",
    stanceGranularity: "none",
    features: {
      bills: true,
      featuredBills: false,
      showFactionStances: false,
      billDiscussions: true,
      generalQuestions: true,
      committeeMinutes: false,
      pressConferences: false,
      members: true,
      search: true,
      aiChat: false,
    },
  };
}
