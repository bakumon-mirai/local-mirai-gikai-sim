import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN_CATALOG_CHOICES } from "./ai-handoff";
import {
  DEFAULT_SIMULATOR_STATE,
  buildSimulatorQueryString,
  parseSimulatorUrlParams,
} from "./url-state";

describe("url-state", () => {
  it("空のクエリ文字列では既定値を返す", () => {
    expect(parseSimulatorUrlParams("")).toEqual(DEFAULT_SIMULATOR_STATE);
  });

  it("クエリパラメータから各設定を復元できる", () => {
    const parsed = parseSimulatorUrlParams(
      "?layout=bills&sessionStyle=bar&muni=pref&session=in_session&page=bill-detail&bills=1&featuredBills=0&stance=member&discussions=0&questions=1&committee=0&press=0&members=0&districts=0&rss=1&search=1&chat=1&billDetail=compact&questionDetail=card&committeesList=filter&committeeDetail=simple&pressDetail=simple"
    );
    expect(parsed).toEqual({
      homeLayout: "bills",
      sessionState: "in_session",
      billsSessionStyle: "bar",
      stanceGranularity: "member",
      municipalityKey: "pref",
      hasDistricts: false,
      enableReportRss: true,
      page: "bill-detail",
      features: {
        bills: true,
        featuredBills: false,
        showFactionStances: false,
        billDiscussions: false,
        generalQuestions: true,
        committeeMinutes: false,
        pressConferences: false,
        members: false,
        search: true,
        aiChat: true,
      },
      designChoices: {
        billDetailStyle: "compact",
        questionDetailStyle: "card",
        committeesListStyle: "filter",
        committeeDetailStyle: "simple",
        pressDetailStyle: "simple",
      },
    });
  });

  it("districts未指定時はmuni=townならfalse、それ以外はtrueになる", () => {
    expect(parseSimulatorUrlParams("?muni=town").hasDistricts).toBe(false);
    expect(parseSimulatorUrlParams("?muni=city").hasDistricts).toBe(true);
    expect(parseSimulatorUrlParams("?muni=city&districts=0").hasDistricts).toBe(
      false
    );
  });

  it("不正なパラメータ値は既定値へフォールバックする", () => {
    const parsed = parseSimulatorUrlParams(
      "?layout=unknown&muni=mars&bills=maybe&stance=invalid&billDetail=invalid&questionDetail=invalid&committeesList=invalid&committeeDetail=invalid&pressDetail=invalid"
    );
    expect(parsed.homeLayout).toBe(DEFAULT_SIMULATOR_STATE.homeLayout);
    expect(parsed.municipalityKey).toBe(
      DEFAULT_SIMULATOR_STATE.municipalityKey
    );
    expect(parsed.stanceGranularity).toBe(
      DEFAULT_SIMULATOR_STATE.stanceGranularity
    );
    expect(parsed.features.bills).toBe(DEFAULT_SIMULATOR_STATE.features.bills);
    expect(parsed.designChoices).toEqual(DEFAULT_DESIGN_CATALOG_CHOICES);
  });

  it("シリアライズとパースが往復で一致する", () => {
    const state = {
      homeLayout: "bills" as const,
      sessionState: "in_session" as const,
      billsSessionStyle: "bar" as const,
      stanceGranularity: "none" as const,
      municipalityKey: "town" as const,
      hasDistricts: false,
      enableReportRss: true,
      page: "committees" as const,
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
        aiChat: true,
      },
      designChoices: {
        billDetailStyle: "compact" as const,
        questionDetailStyle: "card" as const,
        committeesListStyle: "filter" as const,
        committeeDetailStyle: "simple" as const,
        pressDetailStyle: "simple" as const,
      },
    };
    const qs = buildSimulatorQueryString(state);
    expect(parseSimulatorUrlParams(qs)).toEqual(state);
  });
});
