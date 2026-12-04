import type { PreviewPageKey } from "@/shims/preview-router";
import type { MunicipalityPresetKey } from "../_data/sample-top-data";

export type HomeLayoutOption = "bills" | "archive";
export type SessionStateOption = "closed" | "in_session";
export type BillsSessionStyleOption = "card" | "bar";
export type StanceGranularityOption = "faction" | "member" | "none";

const VALID_PAGES = new Set<PreviewPageKey>([
  "home",
  "bills",
  "bill-detail",
  "questions",
  "question-detail",
  "committees",
  "committee-detail",
  "committee-transcript",
  "press-conferences",
  "press-conference-detail",
  "members",
  "member-detail",
  "search",
]);

export type FeatureState = {
  bills: boolean;
  featuredBills: boolean;
  showFactionStances: boolean;
  billDiscussions: boolean;
  generalQuestions: boolean;
  committeeMinutes: boolean;
  pressConferences: boolean;
  members: boolean;
  search: boolean;
  aiChat: boolean;
};

export type SimulatorState = {
  homeLayout: HomeLayoutOption;
  sessionState: SessionStateOption;
  billsSessionStyle: BillsSessionStyleOption;
  stanceGranularity: StanceGranularityOption;
  municipalityKey: MunicipalityPresetKey;
  page: PreviewPageKey;
  features: FeatureState;
};

export const DEFAULT_SIMULATOR_STATE: SimulatorState = {
  homeLayout: "archive",
  sessionState: "closed",
  billsSessionStyle: "card",
  stanceGranularity: "faction",
  municipalityKey: "city",
  page: "home",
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

function parseBoolParam(
  params: URLSearchParams,
  key: string,
  fallback: boolean
): boolean {
  const raw = params.get(key);
  if (raw === null) return fallback;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "1" || normalized === "true") return true;
  if (normalized === "0" || normalized === "false") return false;
  return fallback;
}

export function parseSimulatorUrlParams(search: string): SimulatorState {
  const params = new URLSearchParams(search);

  const rawLayout = params.get("layout");
  const homeLayout: HomeLayoutOption =
    rawLayout === "bills" || rawLayout === "archive"
      ? rawLayout
      : DEFAULT_SIMULATOR_STATE.homeLayout;

  const rawSession = params.get("session");
  const sessionState: SessionStateOption =
    rawSession === "closed" || rawSession === "in_session"
      ? rawSession
      : DEFAULT_SIMULATOR_STATE.sessionState;

  const rawStyle = params.get("sessionStyle");
  let billsSessionStyle: BillsSessionStyleOption =
    DEFAULT_SIMULATOR_STATE.billsSessionStyle;
  if (rawStyle === "card" || rawStyle === "hero") {
    billsSessionStyle = "card";
  } else if (rawStyle === "bar" || rawStyle === "banner") {
    billsSessionStyle = "bar";
  }

  const rawMuni = params.get("muni");
  const municipalityKey: MunicipalityPresetKey =
    rawMuni === "city" || rawMuni === "town" || rawMuni === "pref"
      ? rawMuni
      : DEFAULT_SIMULATOR_STATE.municipalityKey;

  const rawPage = params.get("page") as PreviewPageKey | null;
  const page: PreviewPageKey =
    rawPage && VALID_PAGES.has(rawPage)
      ? rawPage
      : DEFAULT_SIMULATOR_STATE.page;

  const d = DEFAULT_SIMULATOR_STATE.features;
  const showFactionStances = parseBoolParam(
    params,
    "faction",
    d.showFactionStances
  );
  const rawStance = params.get("stance");
  const stanceGranularity: StanceGranularityOption =
    rawStance === "faction" || rawStance === "member" || rawStance === "none"
      ? rawStance
      : showFactionStances
        ? DEFAULT_SIMULATOR_STATE.stanceGranularity
        : "none";

  return {
    homeLayout,
    sessionState,
    billsSessionStyle,
    stanceGranularity,
    municipalityKey,
    page,
    features: {
      bills: parseBoolParam(params, "bills", d.bills),
      featuredBills: parseBoolParam(params, "featuredBills", d.featuredBills),
      showFactionStances: stanceGranularity === "faction",
      billDiscussions: parseBoolParam(params, "discussions", d.billDiscussions),
      generalQuestions: parseBoolParam(
        params,
        "questions",
        d.generalQuestions
      ),
      committeeMinutes: parseBoolParam(
        params,
        "committee",
        d.committeeMinutes
      ),
      pressConferences: parseBoolParam(params, "press", d.pressConferences),
      members: parseBoolParam(params, "members", d.members),
      search: parseBoolParam(params, "search", d.search),
      aiChat: parseBoolParam(params, "chat", d.aiChat),
    },
  };
}

export function buildSimulatorQueryString(state: SimulatorState): string {
  const params = new URLSearchParams();
  params.set("layout", state.homeLayout);
  if (state.homeLayout === "bills") {
    params.set("sessionStyle", state.billsSessionStyle);
  }
  params.set("muni", state.municipalityKey);
  if (state.sessionState !== "closed") {
    params.set("session", state.sessionState);
  }
  if (state.page !== "home") {
    params.set("page", state.page);
  }
  params.set("bills", state.features.bills ? "1" : "0");
  params.set("featuredBills", state.features.featuredBills ? "1" : "0");
  params.set("stance", state.stanceGranularity);
  params.set("faction", state.stanceGranularity === "faction" ? "1" : "0");
  params.set("discussions", state.features.billDiscussions ? "1" : "0");
  params.set("questions", state.features.generalQuestions ? "1" : "0");
  params.set("committee", state.features.committeeMinutes ? "1" : "0");
  params.set("press", state.features.pressConferences ? "1" : "0");
  params.set("members", state.features.members ? "1" : "0");
  params.set("search", state.features.search ? "1" : "0");
  params.set("chat", state.features.aiChat ? "1" : "0");
  return `?${params.toString()}`;
}
