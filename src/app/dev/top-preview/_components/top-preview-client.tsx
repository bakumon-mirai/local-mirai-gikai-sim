"use client";

import {
  Check,
  ChevronRight,
  Copy,
  Link2,
  Menu,
  MessageCircle,
  Monitor,
  Search,
  Send,
  Smartphone,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DesktopNav } from "@/components/layouts/navigation/desktop-nav";
import {
  buildMobileNavItems,
  buildPcNavItems,
  isNavItemActive,
} from "@/components/layouts/navigation/nav-items";
import { PastSessionsSection } from "@/components/top/past-sessions-section";
import { Button } from "@/components/ui/button";
import { CurrentCouncilSession } from "@/features/council-sessions/client/components/current-council-session";
import { resolveSessionSlots } from "@/features/council-sessions/shared/utils/resolve-session-slot-status";
import { BillsSessionProgressCard } from "@/features/top-hero/server/components/bills-session-progress-card";
import { PressConferenceCard } from "@/features/top-hero/server/components/press-conference-card";
import { ArchiveHomeView } from "@/features/top-sections/server/components/archive-home-view";
import { CommitteeSection } from "@/features/top-sections/server/components/committee-section";
import { FeaturedBillsHighlightSection } from "@/features/top-sections/server/components/featured-bills-highlight-section";
import { QuestionsSection } from "@/features/top-sections/server/components/questions-section";
import { ThemeSection } from "@/features/top-sections/server/components/theme-section";
import { cn } from "@/lib/utils";
import {
  PREVIEW_PAGE_DEFAULT_PATH,
  type PreviewPageKey,
  type PreviewRouteTarget,
  PreviewRouterProvider,
} from "@/shims/preview-router";
import {
  MUNICIPALITY_PRESETS,
  type MunicipalityPresetKey,
  SAMPLE_BILL_SUMMARY_CLOSED,
  SAMPLE_BILL_SUMMARY_IN_SESSION,
  SAMPLE_COMMITTEES,
  SAMPLE_FEATURED_BILLS,
  SAMPLE_LATEST_CONFERENCE,
  SAMPLE_PRESS_CONFERENCES,
  SAMPLE_QUESTIONS,
  SAMPLE_RECENT_CONFERENCES,
  SAMPLE_REGULAR_BILL_GROUPS,
  createSampleSessions,
} from "../_data/sample-top-data";
import {
  type DesignCatalogChoices,
  buildAiHandoffPrompt,
  getNonDefaultDesignNotes,
} from "../_utils/ai-handoff";
import {
  PREVIEW_FRAME_SRCDOC,
  isPreviewDocumentReady,
  measurePreviewHeight,
  syncHeadStyles,
} from "../_utils/preview-frame";
import {
  type BillsSessionStyleOption,
  type FeatureState,
  type HomeLayoutOption,
  type SessionStateOption,
  type StanceGranularityOption,
  buildSimulatorQueryString,
  parseSimulatorUrlParams,
} from "../_utils/url-state";
import { SubpagePreviewRouter } from "./subpage-previews";

type ViewportOption = "desktop" | "mobile";

const FEATURE_LABELS: Array<{
  key: keyof FeatureState;
  label: string;
  hint: string;
}> = [
  { key: "bills", label: "議案一覧・詳細", hint: "Tier 1 以上" },
  {
    key: "featuredBills",
    label: "注目の議案（トップ掲載）",
    hint: "議案 ON 時にトップへピックアップ表示",
  },
  {
    key: "showFactionStances",
    label: "会派別賛否",
    hint: "会派別データがある場合",
  },
  {
    key: "billDiscussions",
    label: "議案の議論・質疑",
    hint: "議案詳細の要約＋折りたたみ質疑ログ",
  },
  {
    key: "generalQuestions",
    label: "一般質問・代表質問",
    hint: "会議録アーカイブ",
  },
  {
    key: "committeeMinutes",
    label: "委員会議事録",
    hint: "記名ありの委員会記録",
  },
  {
    key: "pressConferences",
    label: "首長記者会見",
    hint: "定例会見の公開がある場合",
  },
  {
    key: "members",
    label: "議員一覧・各議員",
    hint: "PC上部メニュー表示／スマホは5枠空き時のみボトム配置",
  },
  { key: "search", label: "横断検索・テーマ", hint: "キーワード・8テーマ検索" },
  { key: "aiChat", label: "AIチャット", hint: "LLM APIキー設定時" },
];

function PreviewViewportFrame({
  viewport,
  children,
}: {
  viewport: ViewportOption;
  children: ReactNode;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState(900);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const setupDocument = () => {
      const doc = iframe.contentDocument;
      if (!isPreviewDocumentReady(doc)) return;

      doc.documentElement.lang = document.documentElement.lang || "ja";
      doc.documentElement.className = document.documentElement.className;
      doc.body.className = document.body.className;
      doc.body.style.margin = "0";
      doc.body.style.overflowX = "hidden";

      syncHeadStyles(document, doc);

      let root = doc.getElementById("preview-root");
      if (!root) {
        root = doc.createElement("div");
        root.id = "preview-root";
        doc.body.replaceChildren(root);
      }
      setMountNode(root);
    };

    iframe.addEventListener("load", setupDocument);
    setupDocument();

    const headObserver = new MutationObserver(() => {
      const doc = iframe.contentDocument;
      if (!isPreviewDocumentReady(doc)) return;
      syncHeadStyles(document, doc);
    });
    headObserver.observe(document.head, { childList: true });

    return () => {
      iframe.removeEventListener("load", setupDocument);
      headObserver.disconnect();
      setMountNode(null);
    };
  }, []);

  useEffect(() => {
    if (!mountNode) return;

    const updateHeight = () => {
      setHeight(measurePreviewHeight(mountNode, 400));
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(mountNode);
    return () => observer.disconnect();
  }, [mountNode]);

  return (
    <>
      <iframe
        ref={iframeRef}
        title="トップページプレビュー"
        srcDoc={PREVIEW_FRAME_SRCDOC}
        style={{ height: `${height}px` }}
        className={cn(
          "w-full rounded-2xl border border-mirai-border bg-mirai-surface shadow-sm transition-all",
          viewport === "mobile" ? "max-w-[390px]" : "max-w-full"
        )}
      />
      {mountNode ? createPortal(children, mountNode) : null}
    </>
  );
}

export function TopPreviewClient() {
  const initialState = useMemo(
    () =>
      parseSimulatorUrlParams(
        typeof window !== "undefined" ? window.location.search : ""
      ),
    []
  );
  const [homeLayout, setHomeLayout] = useState<HomeLayoutOption>(
    initialState.homeLayout
  );
  const [sessionState, setSessionState] = useState<SessionStateOption>(
    initialState.sessionState
  );
  const [billsSessionStyle, setBillsSessionStyle] =
    useState<BillsSessionStyleOption>(initialState.billsSessionStyle);
  const [stanceGranularity, setStanceGranularity] =
    useState<StanceGranularityOption>(initialState.stanceGranularity);
  const [municipalityKey, setMunicipalityKey] =
    useState<MunicipalityPresetKey>(initialState.municipalityKey);
  const [hasDistricts, setHasDistricts] = useState<boolean>(
    initialState.hasDistricts
  );
  const [enableReportRss, setEnableReportRss] = useState<boolean>(
    initialState.enableReportRss
  );
  const [activePage, setActivePage] = useState<PreviewPageKey>(
    initialState.page
  );
  const [previewPathname, setPreviewPathname] = useState<string>(
    PREVIEW_PAGE_DEFAULT_PATH[initialState.page]
  );
  const [selectedItemId, setSelectedItemId] = useState<string | undefined>(
    undefined
  );
  const [previewSearchQuery, setPreviewSearchQuery] = useState<string>("");
  const [viewport, setViewport] = useState<ViewportOption>("desktop");
  const [copied, setCopied] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [designChoices, setDesignChoices] = useState<DesignCatalogChoices>(
    initialState.designChoices
  );

  const handleChangeDesignChoice = <K extends keyof DesignCatalogChoices>(
    key: K,
    value: DesignCatalogChoices[K]
  ) => {
    setDesignChoices((prev) => ({ ...prev, [key]: value }));
  };

  const [features, setFeatures] = useState<FeatureState>(initialState.features);

  const handleSelectPage = (page: PreviewPageKey) => {
    setActivePage(page);
    setPreviewPathname(PREVIEW_PAGE_DEFAULT_PATH[page]);
    setSelectedItemId(undefined);
    if (page !== "search") setPreviewSearchQuery("");
  };

  const handlePreviewNavigate = (target: PreviewRouteTarget) => {
    setActivePage(target.page);
    setPreviewPathname(target.pathname);
    setSelectedItemId(target.itemId);
    if (target.page === "search") {
      setPreviewSearchQuery(target.searchQuery ?? "");
    }
  };

  const municipality = MUNICIPALITY_PRESETS[municipalityKey];
  const sessions = useMemo(
    () => createSampleSessions(municipality.regularSessionMonths),
    [municipality.regularSessionMonths]
  );

  const today = sessionState === "in_session" ? "2026-09-17" : "2026-08-26";
  const currentSession = sessionState === "in_session" ? sessions[2] : null;
  const nextSession = sessionState === "in_session" ? sessions[3] : sessions[2];
  const sessionSlots = useMemo(
    () =>
      resolveSessionSlots(sessions, today, municipality.regularSessionMonths),
    [sessions, today, municipality.regularSessionMonths]
  );

  const mobileNavItems = useMemo(
    () => buildMobileNavItems(features),
    [features]
  );
  const pcNavItems = useMemo(
    () => buildPcNavItems(features, municipality.executiveTitle),
    [features, municipality.executiveTitle]
  );

  const applyPreset = (
    preset: "bills-tier2" | "archive-full" | "archive-town"
  ) => {
    if (preset === "bills-tier2") {
      setHomeLayout("bills");
      setMunicipalityKey("city");
      setHasDistricts(true);
      setSessionState("closed");
      setStanceGranularity("faction");
      setFeatures({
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
      });
      return;
    }
    if (preset === "archive-full") {
      setHomeLayout("archive");
      setMunicipalityKey("pref");
      setHasDistricts(true);
      setSessionState("closed");
      setStanceGranularity("faction");
      setFeatures({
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
      });
      return;
    }
    setHomeLayout("archive");
    setMunicipalityKey("town");
    setHasDistricts(false);
    setSessionState("closed");
    setStanceGranularity("none");
    setFeatures({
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
    });
  };

  const toggleFeature = (key: keyof FeatureState) => {
    setFeatures((prev) => {
      const nextValue = !prev[key];
      if (key === "showFactionStances") {
        setStanceGranularity(nextValue ? "faction" : "none");
      }
      return { ...prev, [key]: nextValue };
    });
  };

  const handleSelectStanceGranularity = (next: StanceGranularityOption) => {
    setStanceGranularity(next);
    setFeatures((prev) => ({
      ...prev,
      showFactionStances: next === "faction",
    }));
  };

  const configSnippet = useMemo(() => {
    const billsSessionLine =
      homeLayout === "bills"
        ? `\nbillsSessionStyle: "${billsSessionStyle}" as "card" | "bar",`
        : "";
    return `homeLayout: "${homeLayout}" as "bills" | "archive",${billsSessionLine}
executiveTitle: "${municipality.executiveTitle}",
executiveName: "" as string,
governmentTerm: "${municipality.governmentTerm}",
regularSessionMonths: [${municipality.regularSessionMonths.join(", ")}] as readonly number[],
features: {
  bills: ${features.bills} as boolean,
  featuredBills: ${features.featuredBills} as boolean,
  showFactionStances: ${stanceGranularity === "faction"} as boolean,
  billDiscussions: ${features.billDiscussions} as boolean,
  generalQuestions: ${features.generalQuestions} as boolean,
  committeeMinutes: ${features.committeeMinutes} as boolean,
  pressConferences: ${features.pressConferences} as boolean,
  members: ${features.members} as boolean,
  search: ${features.search} as boolean,
  aiChat: ${features.aiChat} as boolean,
  aiInterview: false as boolean,
  showTeamMiraiSection: false as boolean,
},
billsConfig: {
  stanceGranularity: "${stanceGranularity}" as "faction" | "member" | "none",
},
membersConfig: {
  hasDistricts: ${hasDistricts} as boolean,
  xListUrl: "" as string,
  enableReportRss: ${enableReportRss} as boolean,
},`;
  }, [
    homeLayout,
    billsSessionStyle,
    stanceGranularity,
    hasDistricts,
    enableReportRss,
    municipality,
    features,
  ]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(configSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buildCurrentShareUrl = () => {
    const query = buildSimulatorQueryString({
      homeLayout,
      sessionState,
      billsSessionStyle,
      stanceGranularity,
      municipalityKey,
      hasDistricts,
      enableReportRss,
      page: activePage,
      features,
      designChoices,
    });
    const baseUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "";
    return `${baseUrl}${query}`;
  };

  const handleCopyShareUrl = async () => {
    await navigator.clipboard.writeText(buildCurrentShareUrl());
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2000);
  };

  const handleCopyAiPrompt = async () => {
    const prompt = buildAiHandoffPrompt({
      configSnippet,
      shareUrl: buildCurrentShareUrl(),
      designChoices,
    });
    await navigator.clipboard.writeText(prompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2000);
  };

  const nonDefaultDesignNotes = useMemo(
    () => getNonDefaultDesignNotes(designChoices),
    [designChoices]
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-mirai-text">
          トップ構成・パーツ選択シミュレーター
        </h1>
        <p className="mt-1 text-sm text-mirai-text-secondary">
          自治体の調査結果に合わせて、トップページの型（議案中心 /
          議事録・活動中心）と各パーツの ON/OFF
          を切り替えながら実画面イメージを確認できます。
        </p>
      </div>

      {/* コントロールパネル */}
      <div className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-mirai-text-secondary mr-1">
            おすすめプリセット:
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset("bills-tier2")}
          >
            議案中心（Tier 2）
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset("archive-full")}
          >
            議事録中心（フル構成・県議会型）
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset("archive-town")}
          >
            議事録中心（小規模町・記者会見/委員会なし）
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-mirai-text-secondary">
              トップの型（homeLayout）
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={homeLayout === "bills" ? "default" : "outline"}
                onClick={() => setHomeLayout("bills")}
              >
                bills（議案中心）
              </Button>
              <Button
                type="button"
                size="sm"
                variant={homeLayout === "archive" ? "default" : "outline"}
                onClick={() => setHomeLayout("archive")}
              >
                archive（議事録中心）
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-mirai-text-secondary">
              自治体タイプ（語彙・開催月）
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                Object.keys(MUNICIPALITY_PRESETS) as MunicipalityPresetKey[]
              ).map((key) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={municipalityKey === key ? "default" : "outline"}
                  onClick={() => {
                    setMunicipalityKey(key);
                    setHasDistricts(key !== "town");
                  }}
                >
                  {MUNICIPALITY_PRESETS[key].cityName.replace("サンプル", "")}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-mirai-text-secondary">
              表示状態 / 画面幅
            </span>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={sessionState === "closed" ? "default" : "outline"}
                onClick={() => setSessionState("closed")}
              >
                閉会中
              </Button>
              <Button
                type="button"
                size="sm"
                variant={sessionState === "in_session" ? "default" : "outline"}
                onClick={() => setSessionState("in_session")}
              >
                会期中
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewport === "desktop" ? "default" : "outline"}
                onClick={() => setViewport("desktop")}
              >
                <Monitor className="size-3.5" />
                PC
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewport === "mobile" ? "default" : "outline"}
                onClick={() => setViewport("mobile")}
              >
                <Smartphone className="size-3.5" />
                スマホ幅
              </Button>
            </div>
          </div>
        </div>

        {homeLayout === "bills" && (
          <div className="flex flex-wrap items-center gap-2 border-t border-mirai-border pt-4">
            <span className="text-xs font-bold text-mirai-text-secondary mr-1">
              議案中心の会期表示:
            </span>
            <Button
              type="button"
              size="sm"
              variant={billsSessionStyle === "card" ? "default" : "outline"}
              onClick={() => setBillsSessionStyle("card")}
            >
              案1: 会期カード（card）
            </Button>
            <Button
              type="button"
              size="sm"
              variant={billsSessionStyle === "bar" ? "default" : "outline"}
              onClick={() => setBillsSessionStyle("bar")}
            >
              案2: 開会・閉会バー（bar）
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-mirai-text-secondary">
            載せるパーツ（siteConfig.features）
          </span>
          <div className="flex flex-wrap gap-2">
            {FEATURE_LABELS.map(({ key, label, hint }) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={features[key] ? "default" : "outline"}
                onClick={() => toggleFeature(key)}
                title={hint}
              >
                {features[key] ? "ON" : "OFF"} : {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-mirai-text-secondary">
            議案の賛否表示（billsConfig.stanceGranularity）:
          </span>
          {(
            [
              { key: "faction", label: "会派別（faction）" },
              { key: "member", label: "議員個人別（member）" },
              { key: "none", label: "表示なし（none）" },
            ] as const
          ).map(({ key, label }) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={stanceGranularity === key ? "default" : "outline"}
              onClick={() => handleSelectStanceGranularity(key)}
            >
              {label}
            </Button>
          ))}
        </div>

        {features.members && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-mirai-text-secondary">
              議員ページの補助設定:
            </span>
            <Button
              type="button"
              size="sm"
              variant={hasDistricts ? "default" : "outline"}
              onClick={() => setHasDistricts((prev) => !prev)}
            >
              選挙区絞り込み: {hasDistricts ? "あり" : "なし（全市一括）"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={enableReportRss ? "default" : "outline"}
              onClick={() => setEnableReportRss((prev) => !prev)}
            >
              議員の発信まとめ（RSS）: {enableReportRss ? "ON" : "OFF"}
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-mirai-border pt-4">
          <span className="text-xs font-bold text-mirai-text-secondary">
            表示ページ（プレビュー内のナビ・カードをクリックしても遷移できます）
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "home", label: "トップ" },
                { key: "bills", label: "議案一覧" },
                { key: "bill-detail", label: "議案詳細" },
                { key: "questions", label: "一般質問" },
                { key: "question-detail", label: "一般質問詳細" },
                { key: "committees", label: "委員会" },
                { key: "committee-detail", label: "委員会詳細" },
                { key: "committee-transcript", label: "委員会やり取り" },
                {
                  key: "press-conferences",
                  label: `${municipality.executiveTitle}会見`,
                },
                {
                  key: "press-conference-detail",
                  label: `${municipality.executiveTitle}会見詳細`,
                },
                { key: "members", label: "議員一覧" },
                { key: "member-detail", label: "各議員ページ" },
                { key: "search", label: "横断検索" },
              ] as Array<{ key: PreviewPageKey; label: string }>
            ).map(({ key, label }) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={activePage === key ? "default" : "outline"}
                onClick={() => handleSelectPage(key)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* プレビュー領域（iframe で独立ビューポートを作り PC / スマホ幅のメディアクエリを正確に反映） */}
      <div className="flex justify-center">
        <PreviewViewportFrame viewport={viewport}>
          <PreviewRouterProvider
            pathname={previewPathname}
            onNavigate={handlePreviewNavigate}
          >
            <div className="w-full bg-mirai-surface">
              {/* 疑似ヘッダー */}
              <div className="bg-white border-b border-mirai-border px-4 py-3 flex items-center justify-between gap-3">
                <Link
                  href="/"
                  className="font-bold text-sm text-mirai-text whitespace-nowrap hover:text-archive-accent transition-colors"
                >
                  みらい議会＠{municipality.cityName}
                </Link>
                {homeLayout === "archive" && viewport === "desktop" && (
                  <DesktopNav
                    features={features}
                    executiveTitle={municipality.executiveTitle}
                  />
                )}
                <div className="flex items-center gap-2 text-xs text-mirai-text-muted">
                  {features.search ? (
                    <Link
                      href="/search"
                      className="inline-flex items-center gap-1 text-mirai-text-secondary hover:text-archive-accent"
                    >
                      <Search className="size-3.5" />
                      検索あり
                    </Link>
                  ) : (
                    <span>検索なし</span>
                  )}
                  {homeLayout === "archive" &&
                    viewport === "mobile" &&
                    features.members &&
                    !mobileNavItems.some((item) => item.href === "/members") && (
                      <Link
                        href="/members"
                        className="inline-flex items-center gap-1 rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-mirai-text-secondary hover:bg-archive-surface-tint"
                      >
                        <Menu className="size-3.5" />
                        議員
                      </Link>
                    )}
                  {homeLayout === "bills" && (
                    <Link
                      href="/bills"
                      className="inline-flex items-center gap-1 rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-mirai-text-secondary hover:bg-archive-surface-tint"
                    >
                      <Menu className="size-3.5" />
                      メニュー({pcNavItems.length})
                    </Link>
                  )}
                </div>
              </div>

              {/* 本体（PC幅で AI チャット ON のときは本番同様に右サイドパネルを並べる） */}
              <div
                className={cn(
                  "w-full",
                  features.aiChat && viewport === "desktop" && "flex items-start"
                )}
              >
                <div className="flex-1 min-w-0">
                  {activePage !== "home" ? (
                    <SubpagePreviewRouter
                      page={activePage}
                      homeLayout={homeLayout}
                      municipality={municipality}
                      features={features}
                      hasDistricts={hasDistricts}
                      onChangeHasDistricts={setHasDistricts}
                      enableReportRss={enableReportRss}
                      onChangeEnableReportRss={setEnableReportRss}
                      designChoices={designChoices}
                      onChangeDesignChoice={handleChangeDesignChoice}
                      selectedId={selectedItemId}
                      initialSearchQuery={previewSearchQuery}
                    />
                  ) : homeLayout === "archive" ? (
                  <div className="py-4">
                    <ArchiveHomeView
                      currentSession={currentSession}
                      nextSession={nextSession}
                      latestConference={SAMPLE_LATEST_CONFERENCE}
                      recentConferences={SAMPLE_RECENT_CONFERENCES}
                      inSessionCounts={
                        sessionState === "in_session"
                          ? { deliberatingBills: 4, questioners: 12 }
                          : null
                      }
                      today={today}
                      sessionSlots={sessionSlots}
                      committeeMeetings={SAMPLE_COMMITTEES}
                      questions={SAMPLE_QUESTIONS}
                      questionSessionName="令和8年 6月定例会"
                      billSummary={
                        sessionState === "in_session"
                          ? SAMPLE_BILL_SUMMARY_IN_SESSION
                          : SAMPLE_BILL_SUMMARY_CLOSED
                      }
                      billsSessionSlug={
                        sessionState === "in_session" ? "r8-09" : "r8-06"
                      }
                      isBillSessionInSession={sessionState === "in_session"}
                      pastSessions={sessions}
                      pressConferences={SAMPLE_PRESS_CONFERENCES}
                      featuredBills={SAMPLE_FEATURED_BILLS}
                      showFeaturedBills={features.featuredBills}
                      showFactionStances={features.showFactionStances}
                      cityName={municipality.cityName}
                      councilName={municipality.councilName}
                      executiveTitle={municipality.executiveTitle}
                      governmentTerm={municipality.governmentTerm}
                      features={features}
                    />
                  </div>
                ) : (
                  <div className="bg-white">
                    {/* ヒーロー（案1・案2・会期状態にかかわらず共通） */}
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                      <div className="rounded-2xl bg-mirai-gradient p-8 text-mirai-text">
                        <p className="text-xs font-medium text-primary-accent">
                          議案中心レイアウト（homeLayout: &quot;bills&quot;）
                        </p>
                        <p className="mt-2 text-xl font-bold leading-relaxed">
                          いま{municipality.councilName}で議論されていること
                          <br />
                          やさしい言葉で説明します
                        </p>
                      </div>
                    </div>

                    {/* ヒーロー直下の会期表示のみ切替（案1: 会期カード / 案2: 開会・閉会バー） */}
                    {billsSessionStyle === "card" ? (
                      <BillsSessionProgressCard
                        currentSession={currentSession}
                        nextSession={nextSession}
                        today={today}
                        counts={
                          sessionState === "in_session"
                            ? { deliberatingBills: 4, questioners: 12 }
                            : null
                        }
                        showBills={features.bills}
                        showGeneralQuestions={features.generalQuestions}
                      />
                    ) : (
                      <CurrentCouncilSession session={currentSession} />
                    )}

                    {/* 記者会見・委員会・一般質問を議案の上へ配置（議事録ベースパーツを活用） */}
                    {(features.pressConferences ||
                      features.committeeMinutes ||
                      features.generalQuestions) && (
                      <div className="bg-mirai-surface-muted py-8">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
                          {features.pressConferences && (
                            <PressConferenceCard
                              conference={SAMPLE_LATEST_CONFERENCE}
                              recent={SAMPLE_RECENT_CONFERENCES}
                              executiveTitle={municipality.executiveTitle}
                            />
                          )}

                          {features.committeeMinutes && (
                            <CommitteeSection
                              meetings={SAMPLE_COMMITTEES}
                              isInSession={sessionState === "in_session"}
                              className=""
                            />
                          )}

                          {features.generalQuestions && (
                            <QuestionsSection
                              questions={SAMPLE_QUESTIONS}
                              sessionName="令和8年 6月定例会"
                              className=""
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {/* 注目の議案・議案セクション */}
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
                      {features.bills ? (
                        <>
                          {features.featuredBills && (
                            <FeaturedBillsHighlightSection
                              bills={SAMPLE_FEATURED_BILLS}
                              showFactionStances={features.showFactionStances}
                              className="rounded-2xl border border-mirai-border bg-white p-5"
                            />
                          )}

                          {/* タグ別の通常議案サンプル */}
                          <div className="flex flex-col gap-6">
                            {SAMPLE_REGULAR_BILL_GROUPS.map((group) => (
                              <div
                                key={group.tagLabel}
                                className="flex flex-col gap-3"
                              >
                                <div>
                                  <h3 className="font-rounded text-base font-bold text-mirai-text">
                                    {group.tagLabel}
                                  </h3>
                                  <p className="text-xs text-mirai-text-secondary">
                                    {group.tagDescription}
                                  </p>
                                </div>

                                <div className="grid gap-3 md:grid-cols-2">
                                  {group.bills.map((bill) => (
                                    <Link
                                      key={bill.id}
                                      href={`/bills/${bill.id}`}
                                      className="rounded-xl border border-mirai-border bg-white p-4 flex flex-col gap-1.5 hover:bg-archive-surface-tint transition-colors"
                                    >
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 text-[11px] font-medium text-archive-pill-text">
                                          {bill.statusLabel}
                                        </span>
                                        {features.showFactionStances && (
                                          <span className="rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-[11px] text-mirai-text-secondary">
                                            {bill.factionNote}
                                          </span>
                                        )}
                                      </div>
                                      <p className="font-bold text-sm text-mirai-text leading-snug">
                                        {bill.title}
                                      </p>
                                      <p className="text-xs text-mirai-text-secondary leading-relaxed">
                                        {bill.summary}
                                      </p>
                                    </Link>
                                  ))}
                                </div>

                                {group.hasMore && (
                                  <Link
                                    href="/bills"
                                    className="rounded-xl border border-mirai-border bg-white px-4 py-3 flex items-center justify-between text-xs font-bold text-mirai-text hover:bg-archive-surface-tint transition-colors"
                                  >
                                    <span>
                                      その他の{group.tagLabel}議案はこちら
                                    </span>
                                    <ChevronRight
                                      className="size-4 text-mirai-text-muted shrink-0"
                                      aria-hidden
                                    />
                                  </Link>
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-mirai-border bg-white/60 p-5 text-xs text-mirai-text-secondary">
                          「議案一覧・詳細（features.bills）」が OFF
                          のため、議案パーツは非表示になります。議案を出さない自治体では
                          homeLayout: &quot;archive&quot; をおすすめします。
                        </div>
                      )}

                      {/* 横断検索・8テーマ（features.search ON 時に表示） */}
                      {features.search && (
                        <ThemeSection
                          governmentTerm={municipality.governmentTerm}
                          className="rounded-2xl border border-mirai-border bg-white p-5"
                        />
                      )}

                      {/* ヘッダーメニュー・横断検索の反映確認 */}
                      <div className="rounded-2xl border border-mirai-border bg-white p-4 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-mirai-text-muted mr-1">
                          メニュー項目:
                        </span>
                        {pcNavItems.map((item) => (
                          <span
                            key={item.href}
                            className="rounded-full bg-mirai-surface-grouped px-3 py-1 text-xs font-medium text-mirai-text"
                          >
                            {item.label}
                          </span>
                        ))}
                        {features.search && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-mirai-surface-grouped px-3 py-1 text-xs font-medium text-mirai-text">
                            <Search className="size-3" />
                            横断検索
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 過去の定例会 */}
                    {(features.bills || features.generalQuestions) && (
                      <div className="bg-mirai-surface-muted py-8">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                          <PastSessionsSection
                            sessions={sessions}
                            showBills={features.bills}
                            showGeneralQuestions={features.generalQuestions}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* PC幅の AI チャット右サイドパネルプレビュー */}
              {features.aiChat && viewport === "desktop" && (
                <aside className="w-[320px] shrink-0 border-l border-mirai-border bg-white p-4 flex flex-col gap-4 self-stretch">
                  <div className="flex items-center gap-2 border-b border-mirai-border pb-3">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-mirai-gradient text-mirai-text">
                      <MessageCircle className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-mirai-text">
                        AI チャット（PC 右サイド常駐）
                      </p>
                      <p className="text-[11px] text-mirai-text-secondary">
                        features.aiChat: true で表示
                      </p>
                    </div>
                  </div>
                  <p className="text-xs font-bold leading-relaxed text-mirai-text">
                    議会や議案について、気になることをAIに質問してください。
                  </p>
                  <div className="flex flex-col gap-2">
                    <span className="rounded-xl border border-mirai-border bg-mirai-surface px-3 py-2 text-xs text-mirai-text-secondary">
                      いま注目されている議案は？
                    </span>
                    <span className="rounded-xl border border-mirai-border bg-mirai-surface px-3 py-2 text-xs text-mirai-text-secondary">
                      子育て・教育に関する議論を教えて
                    </span>
                  </div>
                  <div className="mt-auto rounded-full border border-mirai-border bg-mirai-surface px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-mirai-text-muted">
                    <span>わからないことをAIに質問する</span>
                    <span className="inline-flex size-7 items-center justify-center rounded-full bg-mirai-gradient text-mirai-text">
                      <Send className="size-3.5" />
                    </span>
                  </div>
                </aside>
              )}
            </div>

            {/* スマホ幅の AI チャットフローティングボタンプレビュー */}
            {features.aiChat && viewport === "mobile" && (
              <div className="px-4 py-3 bg-mirai-surface">
                <div className="rounded-full bg-mirai-gradient p-[2px] shadow-sm">
                  <div className="rounded-full bg-white px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-mirai-text-secondary">
                      わからないことをAIに質問する
                    </span>
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-mirai-gradient text-mirai-text">
                      <MessageCircle className="size-4" />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* スマホボトムナビのイメージ */}
            {homeLayout === "archive" && mobileNavItems.length > 1 && (
              <div className="border-t border-archive-divider bg-white px-3 py-2 flex items-center justify-around text-xs text-mirai-text-secondary">
                {mobileNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "px-2.5 py-1 rounded-full transition-colors",
                      isNavItemActive(item, previewPathname) &&
                        "bg-archive-pill-bg text-archive-pill-text font-medium"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          </PreviewRouterProvider>
        </PreviewViewportFrame>
      </div>

      {/* siteConfig スニペット出力 */}
      <div className="rounded-2xl border border-mirai-border bg-white p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-mirai-text">
              この構成の `web/src/config/site.config.ts` 設定スニペット
            </h2>
            <p className="text-xs text-mirai-text-secondary">
              選んだ組み合わせをそのまま `site.config.ts`
              に貼り付けて反映できます。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleCopyAiPrompt}
            >
              {promptCopied ? (
                <>
                  <Check className="size-3.5" />
                  AI指示文をコピーしました
                </>
              ) : (
                <>
                  <Sparkles className="size-3.5" />
                  AI指示文をコピー
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyShareUrl}
            >
              {urlCopied ? (
                <>
                  <Check className="size-3.5" />
                  URLをコピーしました
                </>
              ) : (
                <>
                  <Link2 className="size-3.5" />
                  この構成のURLをコピー
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="size-3.5" />
                  コピーしました
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  設定をコピー
                </>
              )}
            </Button>
          </div>
        </div>
        <pre className="rounded-xl bg-mirai-surface p-4 text-xs overflow-x-auto text-mirai-text">
          <code>{configSnippet}</code>
        </pre>
        {nonDefaultDesignNotes.length > 0 && (
          <div className="mt-3 rounded-xl border border-mirai-border bg-mirai-surface px-4 py-3 text-xs text-mirai-text-secondary">
            <p className="font-bold text-mirai-text mb-1">
              AI指示文に含まれる画面デザイン補足（標準と異なる選択）:
            </p>
            <ul className="list-disc pl-4 space-y-0.5">
              {nonDefaultDesignNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
