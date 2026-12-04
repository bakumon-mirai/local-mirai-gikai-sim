import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Landmark,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Mic,
  PlayCircle,
  Search,
  Share2,
  Sparkles,
  Tag,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatJapaneseDate } from "@/features/committee-minutes/shared/utils/format-japanese-date";
import { questionTypeLabel } from "@/features/general-questions/shared/utils/question-type-label";
import { buildTopThemes } from "@/features/top-themes/shared/utils/theme-mapping";
import { cn } from "@/lib/utils";
import { formatJapaneseDatePlain } from "@/lib/utils/format-japanese-date";
import type { PreviewPageKey } from "@/shims/preview-router";
import {
  type MunicipalityPreset,
  SAMPLE_COMMITTEES,
  SAMPLE_FEATURED_BILLS,
  SAMPLE_LATEST_CONFERENCE,
  SAMPLE_PRESS_CONFERENCES,
  SAMPLE_QUESTIONS,
  SAMPLE_REGULAR_BILL_GROUPS,
} from "../_data/sample-top-data";
import type { DesignCatalogChoices } from "../_utils/ai-handoff";
import type { FeatureState, HomeLayoutOption } from "../_utils/url-state";
import { MemberDetailPreview, MembersListPreview } from "./member-previews";

type SubpageProps = {
  page: Exclude<PreviewPageKey, "home">;
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  hasDistricts: boolean;
  onChangeHasDistricts: (value: boolean) => void;
  enableReportRss: boolean;
  onChangeEnableReportRss: (value: boolean) => void;
  designChoices: DesignCatalogChoices;
  onChangeDesignChoice: <K extends keyof DesignCatalogChoices>(
    key: K,
    value: DesignCatalogChoices[K]
  ) => void;
  selectedId?: string;
  initialSearchQuery?: string;
};

type UnifiedBill = {
  id: string;
  tagLabel: string;
  title: string;
  summary: string;
  statusLabel: string;
  factionNote?: string;
  isFeatured: boolean;
  formalName: string;
  impactPoints: string[];
  discussionPoints: string[];
};

const ALL_SAMPLE_BILLS: UnifiedBill[] = [
  ...SAMPLE_FEATURED_BILLS.map((b, idx) => ({
    id: b.id,
    tagLabel: b.tagLabel,
    title: b.title,
    summary: b.summary,
    statusLabel: b.statusLabel ?? "審議中",
    factionNote: b.factionNote,
    isFeatured: true,
    formalName: `令和8年第3回定例会 議案第${idx + 1}号`,
    impactPoints: [
      "対象世帯の手続き負担を軽減し、オンライン申請にも対応します。",
      "今年度後半からの段階的な運用開始を予定しています。",
    ],
    discussionPoints: [
      "財源の持続可能性と次年度以降の見通し",
      "デジタル手続きが難しい住民への窓口サポート体制",
    ],
  })),
  ...SAMPLE_REGULAR_BILL_GROUPS.flatMap((group, gIdx) =>
    group.bills.map((b, bIdx) => ({
      id: b.id,
      tagLabel: group.tagLabel,
      title: b.title,
      summary: b.summary,
      statusLabel: b.statusLabel,
      isFeatured: false,
      formalName: `令和8年第3回定例会 議案第${gIdx * 10 + bIdx + 10}号`,
      impactPoints: [
        "既存の条例・予算枠組みを最新の状況に合わせて見直します。",
        "市民生活への急激な影響を避けるため経過措置を設けています。",
      ],
      discussionPoints: [
        "関係団体・住民への周知方法とスケジュール",
        "他自治体との比較における水準の妥当性",
      ],
    }))
  ),
];

const SAMPLE_FACTION_STANCES = [
  {
    name: "みらい市民の会",
    stance: "賛成" as const,
    comment: "子育て・生活支援の充実につながるため賛成。",
  },
  {
    name: "改革ネットワーク",
    stance: "賛成" as const,
    comment: "方向性には賛成。執行状況の定期的な検証を要望。",
  },
  {
    name: "くらしと未来クラブ",
    stance: "賛成" as const,
    comment: "窓口支援の拡充を条件に賛成。",
  },
  {
    name: "自治フォーラム",
    stance: "反対" as const,
    comment: "中長期の財政負担についてさらなる精査が必要として反対。",
  },
];

const SAMPLE_MEMBER_STANCES = [
  { name: "山田 太郎", faction: "みらい市民の会", stance: "賛成" as const },
  { name: "佐藤 花子", faction: "みらい市民の会", stance: "賛成" as const },
  { name: "鈴木 一郎", faction: "改革ネットワーク", stance: "賛成" as const },
  { name: "高橋 美咲", faction: "改革ネットワーク", stance: "賛成" as const },
  { name: "田中 健太", faction: "くらしと未来クラブ", stance: "賛成" as const },
  { name: "伊藤 直美", faction: "無所属", stance: "賛成" as const },
  { name: "渡辺 誠", faction: "自治フォーラム", stance: "反対" as const },
  { name: "中村 裕子", faction: "自治フォーラム", stance: "反対" as const },
  { name: "小林 大輔", faction: "無所属", stance: "欠席" as const },
];

type StanceGranularity = "faction" | "member" | "unknown";

function DisabledFeatureNotice({
  featureLabel,
  homeLayout,
}: {
  featureLabel: string;
  homeLayout: HomeLayoutOption;
}) {
  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-8"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8";

  return (
    <div className={containerClass}>
      <div className="rounded-2xl border border-mirai-border bg-white p-6 text-center flex flex-col items-center gap-3">
        <p className="text-sm font-bold text-mirai-text">
          「{featureLabel}」パーツは現在 OFF になっています
        </p>
        <p className="text-xs text-mirai-text-secondary max-w-md">
          本番サイトではこの機能はナビゲーションやトップページから自動的に非表示になります。上のコントロールパネルで
          ON にするとプレビューを確認できます。
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/">トップへ戻る</Link>
        </Button>
      </div>
    </div>
  );
}

function SubpageHeader({
  title,
  description,
  breadcrumbLabel,
}: {
  title: string;
  description: string;
  breadcrumbLabel: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <nav className="flex items-center gap-1.5 text-xs text-mirai-text-secondary">
        <Link href="/" className="hover:text-archive-accent">
          ホーム
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-mirai-text font-medium">{breadcrumbLabel}</span>
      </nav>
      <h1 className="font-rounded text-2xl font-bold text-mirai-text">
        {title}
      </h1>
      <p className="text-xs sm:text-sm text-mirai-text-secondary">
        {description}
      </p>
    </div>
  );
}

function BillsListPreview({
  homeLayout,
  municipality,
  features,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
}) {
  const [viewMode, setViewMode] = useState<"category" | "flat">("category");
  const [selectedTag, setSelectedTag] = useState<string>("すべて");
  const tags = useMemo(
    () => [
      "すべて",
      ...Array.from(new Set(ALL_SAMPLE_BILLS.map((b) => b.tagLabel))),
    ],
    []
  );

  if (!features.bills) {
    return (
      <DisabledFeatureNotice
        featureLabel="議案一覧・詳細"
        homeLayout={homeLayout}
      />
    );
  }

  const featuredBills = ALL_SAMPLE_BILLS.filter((b) => b.isFeatured);
  const regularBills = ALL_SAMPLE_BILLS.filter((b) => !b.isFeatured);
  const filteredFlat =
    selectedTag === "すべて"
      ? ALL_SAMPLE_BILLS
      : ALL_SAMPLE_BILLS.filter((b) => b.tagLabel === selectedTag);

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  const renderBillCard = (bill: UnifiedBill, highlight = false) => (
    <Link
      key={bill.id}
      href={`/bills/${bill.id}`}
      className={cn(
        "rounded-2xl p-5 flex flex-col gap-2 transition-colors",
        highlight
          ? "border-2 border-archive-accent/40 bg-white shadow-xs hover:bg-archive-surface-tint"
          : "border border-mirai-border bg-white hover:bg-archive-surface-tint"
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {highlight && (
          <span className="inline-flex items-center gap-1 rounded-full bg-archive-accent px-2.5 py-0.5 text-[11px] font-bold text-white">
            <Sparkles className="size-3" />
            注目の議案
          </span>
        )}
        <span className="text-xs font-medium text-primary-accent">
          {bill.tagLabel}
        </span>
        <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 text-[11px] font-medium text-archive-pill-text">
          {bill.statusLabel}
        </span>
        {features.showFactionStances && bill.factionNote && (
          <span className="rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-[11px] text-mirai-text-secondary">
            {bill.factionNote}
          </span>
        )}
      </div>
      <h3 className="font-rounded text-base font-bold text-mirai-text leading-snug">
        {bill.title}
      </h3>
      <p className="text-xs text-mirai-text-secondary leading-relaxed">
        {bill.summary}
      </p>
      <span className="mt-auto pt-1 inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
        くわしく見る
        <ChevronRight className="size-3.5" />
      </span>
    </Link>
  );

  return (
    <div className={containerClass}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SubpageHeader
          title="令和8年 9月定例会の議案一覧"
          description={`${municipality.councilName}に上程された議案をわかりやすくまとめています。カードをクリックすると議案詳細へ遷移します。`}
          breadcrumbLabel="議案一覧"
        />
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            size="sm"
            variant={viewMode === "category" ? "default" : "outline"}
            onClick={() => setViewMode("category")}
          >
            カテゴリ別
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewMode === "flat" ? "default" : "outline"}
            onClick={() => setViewMode("flat")}
          >
            フラット一覧
          </Button>
        </div>
      </div>

      {/* 注目議案の強調セクション */}
      {features.featuredBills && featuredBills.length > 0 && (
        <section className="rounded-[24px] border border-archive-accent/30 bg-archive-surface-tint/60 p-5 flex flex-col gap-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-archive-accent text-white">
              <Sparkles className="size-4" />
            </span>
            <div>
              <h2 className="font-rounded text-lg font-bold text-mirai-text">
                注目の議案
              </h2>
              <p className="text-xs text-mirai-text-secondary">
                市民生活への影響が大きいピックアップ議案
              </p>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {featuredBills.map((bill) => renderBillCard(bill, true))}
          </div>
        </section>
      )}

      {viewMode === "category" ? (
        <div className="flex flex-col gap-7">
          {SAMPLE_REGULAR_BILL_GROUPS.map((group) => {
            const groupBills = regularBills.filter(
              (b) => b.tagLabel === group.tagLabel
            );
            return (
              <section key={group.tagLabel} className="flex flex-col gap-3">
                <div className="border-l-4 border-archive-accent pl-3">
                  <h2 className="font-rounded text-lg font-bold text-mirai-text">
                    {group.tagLabel}
                  </h2>
                  <p className="text-xs text-mirai-text-secondary">
                    {group.tagDescription}
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {groupBills.map((bill) => renderBillCard(bill))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Button
                key={tag}
                type="button"
                size="sm"
                variant={selectedTag === tag ? "default" : "outline"}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </Button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredFlat.map((bill) =>
              renderBillCard(bill, features.featuredBills && bill.isFeatured)
            )}
          </div>
        </>
      )}
    </div>
  );
}

const SAMPLE_BILL_DISCUSSIONS = [
  {
    id: "bd-1",
    stage: "本会議質疑",
    side: "member" as const,
    speaker: "山田 太郎 議員",
    faction: "みらい市民の会",
    text: "対象世帯の拡大に伴う初年度と来年度以降の財源見通しについて、持続可能な設計になっているか確認します。",
  },
  {
    id: "bd-2",
    stage: "本会議質疑",
    side: "admin" as const,
    speaker: "財政部長",
    faction: "執行部",
    text: "国・県の補助メニューを最大限活用し、市単独負担分についても中期財政計画の枠内で賄える見込みです。",
  },
  {
    id: "bd-3",
    stage: "委員会審査",
    side: "member" as const,
    speaker: "渡辺 誠 委員",
    faction: "自治フォーラム",
    text: "オンライン申請を前提とすると、スマートフォンを持たない世帯が取り残される懸念があります。窓口や郵送の案内はどう担保しますか。",
  },
  {
    id: "bd-4",
    stage: "委員会審査",
    side: "admin" as const,
    speaker: "担当課長",
    faction: "執行部",
    text: "対象世帯には紙の案内通知を個別送付し、市役所・支所の窓口および郵送でも同条件で申請できる体制を維持します。",
  },
];

function BillDiscussionSection({
  municipality,
  compact = false,
}: {
  municipality: MunicipalityPreset;
  compact?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewStyle, setViewStyle] = useState<"chat" | "timeline">("chat");

  return (
    <div className="flex flex-col gap-3">
      {!compact && (
        <h2 className="text-[22px] font-bold text-mirai-text">
          💬 定例会での質疑・議論
        </h2>
      )}
      <div
        className={cn(
          "bg-white border border-mirai-border overflow-hidden",
          compact ? "rounded-[24px] p-6" : "rounded-2xl p-5 sm:p-6"
        )}
      >
        {compact && (
          <h2 className="font-rounded text-lg font-bold text-mirai-text mb-3 flex items-center gap-1.5">
            <MessageCircle className="size-4 text-archive-accent" />
            定例会での質疑・議論
          </h2>
        )}

        {/* 議論の要約（常時表示） */}
        <div className="rounded-xl bg-mirai-surface p-4 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-archive-pill-bg px-2.5 py-0.5 text-[11px] font-bold text-archive-pill-text">
              議論の要約
            </span>
            <span className="text-xs text-mirai-text-secondary">
              本会議質疑・委員会審査（{SAMPLE_BILL_DISCUSSIONS.length}発言）
            </span>
          </div>
          <p className="text-sm text-mirai-text leading-relaxed">
            財源の中長期的な持続可能性と、オンライン申請が難しい住民への窓口・郵送サポートのあり方が主な論点となりました。執行部からは中期財政計画内での確保と、紙の個別通知・窓口申請の併用を継続する方針が示されました。
          </p>
        </div>

        {/* アコーディオントリガー */}
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <span className="inline-flex items-center gap-1.5 font-bold">
              <MessageSquareText className="size-4 text-archive-accent" />
              {isOpen
                ? "質疑のやり取りを閉じる"
                : `質疑のやり取りをくわしく見る（${SAMPLE_BILL_DISCUSSIONS.length}発言）`}
            </span>
            <ChevronDown
              className={cn(
                "size-4 text-mirai-text-muted transition-transform",
                isOpen && "rotate-180"
              )}
            />
          </Button>
        </div>

        {/* 展開コンテンツ（チャット形式 / タイムライン形式の2パターン切替） */}
        {isOpen && (
          <div className="mt-4 pt-4 border-t border-archive-divider flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-mirai-text-secondary">
                表示形式を切り替えできます
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={viewStyle === "chat" ? "default" : "outline"}
                  onClick={() => setViewStyle("chat")}
                >
                  チャット形式
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={viewStyle === "timeline" ? "default" : "outline"}
                  onClick={() => setViewStyle("timeline")}
                >
                  タイムライン形式
                </Button>
              </div>
            </div>

            {viewStyle === "chat" ? (
              <div className="flex flex-col gap-4">
                {SAMPLE_BILL_DISCUSSIONS.map((msg) =>
                  msg.side === "member" ? (
                    <div
                      key={msg.id}
                      className="flex items-end justify-end gap-2"
                    >
                      <div className="max-w-[80%] flex flex-col items-end">
                        <span className="mb-1 text-xs text-mirai-text-secondary">
                          {msg.stage} · {msg.speaker}（{msg.faction}）
                        </span>
                        <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-4 py-3">
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                      </div>
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <User className="size-4" />
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-end gap-2">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mirai-surface-muted border border-mirai-border">
                        <MessageCircle className="size-4 text-mirai-text-secondary" />
                      </div>
                      <div className="max-w-[80%]">
                        <span className="mb-1 block text-xs text-mirai-text-secondary">
                          {msg.speaker}（{msg.faction}）
                        </span>
                        <div className="rounded-2xl rounded-bl-sm bg-mirai-surface border border-mirai-border px-4 py-3">
                          <p className="text-sm leading-relaxed text-mirai-text">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            ) : (
              <ol className="relative border-l-2 border-archive-divider ml-2.5 pl-5 flex flex-col gap-4">
                {SAMPLE_BILL_DISCUSSIONS.map((msg) => (
                  <li key={msg.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[27px] top-1.5 size-3 rounded-full border-2 border-white",
                        msg.side === "member"
                          ? "bg-primary"
                          : "bg-archive-accent"
                      )}
                    />
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="rounded-full bg-mirai-surface-warm px-2 py-0.5 text-[11px] font-medium text-archive-beige-text">
                        {msg.stage}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-bold",
                          msg.side === "member"
                            ? "bg-archive-pill-bg text-archive-pill-text"
                            : "bg-mirai-surface-grouped text-mirai-text-secondary"
                        )}
                      >
                        {msg.side === "member" ? "質問" : "答弁"}
                      </span>
                      <span className="text-xs font-bold text-mirai-text">
                        {msg.speaker}
                      </span>
                    </div>
                    <p className="text-sm text-mirai-text leading-relaxed">
                      {msg.text}
                    </p>
                  </li>
                ))}
              </ol>
            )}

            <div className="flex justify-end">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                {municipality.councilName} 公式会議録で発言を確認
                <ExternalLink className="size-3.5" />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const BILL_PROGRESS_STEPS = [
  "議案\n上程",
  "委員会\n審査",
  "本会議\n採決",
  "可決\n/否決",
] as const;

function BillDetailPreview({
  homeLayout,
  municipality,
  features,
  selectedId,
  detailStyle,
  setDetailStyle,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  selectedId?: string;
  detailStyle: DesignCatalogChoices["billDetailStyle"];
  setDetailStyle: (next: DesignCatalogChoices["billDetailStyle"]) => void;
}) {
  const [stanceMode, setStanceMode] = useState<StanceGranularity>(
    features.showFactionStances ? "faction" : "unknown"
  );

  if (!features.bills) {
    return (
      <DisabledFeatureNotice
        featureLabel="議案一覧・詳細"
        homeLayout={homeLayout}
      />
    );
  }

  const bill =
    ALL_SAMPLE_BILLS.find((b) => b.id === selectedId) ?? ALL_SAMPLE_BILLS[0];
  const isArchiveLayout = homeLayout === "archive";
  const isApproved = bill.statusLabel === "可決";
  const currentStep = isApproved ? 4 : 2;
  const progressWidth = isApproved ? 100 : 38;
  const statusMessage = isApproved ? "可決" : "委員会審査中";

  const wrapperClass = isArchiveLayout
    ? "mx-4 pc:mx-16 pt-6 pb-10"
    : "max-w-4xl mx-auto pb-10";
  const innerPadClass = isArchiveLayout ? "" : "px-4 sm:px-6 lg:px-8";

  const forCount = SAMPLE_MEMBER_STANCES.filter(
    (m) => m.stance === "賛成"
  ).length;
  const againstCount = SAMPLE_MEMBER_STANCES.filter(
    (m) => m.stance === "反対"
  ).length;
  const absentCount = SAMPLE_MEMBER_STANCES.filter(
    (m) => m.stance === "欠席"
  ).length;

  const stanceSwitcher = (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        size="sm"
        variant={stanceMode === "faction" ? "default" : "outline"}
        onClick={() => setStanceMode("faction")}
      >
        会派別賛否
      </Button>
      <Button
        type="button"
        size="sm"
        variant={stanceMode === "member" ? "default" : "outline"}
        onClick={() => setStanceMode("member")}
      >
        各議員別賛否
      </Button>
      <Button
        type="button"
        size="sm"
        variant={stanceMode === "unknown" ? "default" : "outline"}
        onClick={() => setStanceMode("unknown")}
      >
        可否のみ・不明
      </Button>
    </div>
  );

  const renderStanceBody = (compact: boolean) => {
    if (stanceMode === "faction") {
      if (compact) {
        return (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {SAMPLE_FACTION_STANCES.map((f) => (
              <div
                key={f.name}
                className="rounded-xl border border-mirai-border p-3.5 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-mirai-text">
                    {f.name}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-bold",
                      f.stance === "賛成"
                        ? "bg-archive-pill-bg text-archive-pill-text"
                        : "bg-archive-coral-bg text-archive-coral-text"
                    )}
                  >
                    {f.stance}
                  </span>
                </div>
                <p className="text-xs text-mirai-text-secondary">{f.comment}</p>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="rounded-2xl border border-mirai-border bg-white px-6 py-2">
          {SAMPLE_FACTION_STANCES.map((f) => (
            <div
              key={f.name}
              className="flex flex-col gap-2 py-4 border-b border-mirai-border last:border-0"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-semibold text-base text-mirai-text">
                  {f.name}
                </span>
                <span
                  className={cn(
                    "shrink-0 px-4 py-1.5 rounded-full text-sm font-bold",
                    f.stance === "賛成"
                      ? "bg-archive-pill-bg text-primary-accent"
                      : "bg-archive-coral-bg text-archive-coral-text"
                  )}
                >
                  {f.stance}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-mirai-text-secondary">
                {f.comment}
              </p>
            </div>
          ))}
        </div>
      );
    }

    if (stanceMode === "member") {
      return (
        <div className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-archive-pill-bg px-3 py-1 font-bold text-primary-accent">
              賛成 {forCount}名
            </span>
            <span className="rounded-full bg-archive-coral-bg px-3 py-1 font-bold text-archive-coral-text">
              反対 {againstCount}名
            </span>
            <span className="rounded-full bg-mirai-surface-grouped px-3 py-1 font-medium text-mirai-text-secondary">
              欠席・退席 {absentCount}名
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {SAMPLE_MEMBER_STANCES.map((m) => (
              <div
                key={m.name}
                className="rounded-xl border border-mirai-border px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-mirai-text truncate">
                    {m.name}
                  </p>
                  <p className="text-[11px] text-mirai-text-secondary truncate">
                    {m.faction}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
                    m.stance === "賛成"
                      ? "bg-archive-pill-bg text-primary-accent"
                      : m.stance === "反対"
                        ? "bg-archive-coral-bg text-archive-coral-text"
                        : "bg-mirai-surface-grouped text-mirai-text-secondary"
                  )}
                >
                  {m.stance}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-sm font-bold text-mirai-text">
            本会議採決結果
          </span>
          <span className="rounded-full bg-archive-pill-bg px-3 py-1 text-xs font-bold text-archive-pill-text">
            {bill.statusLabel}（賛成多数）
          </span>
        </div>
        <p className="text-xs text-mirai-text-secondary leading-relaxed">
          {municipality.councilName}
          では各議員・会派別の賛否内訳が公式に公開されていないため、議案全体の議決結果のみを表示しています（不明・非公開）。
        </p>
      </div>
    );
  };

  const styleSwitcher = (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 mb-4",
        !isArchiveLayout && "px-4 sm:px-6 lg:px-8 pt-4"
      )}
    >
      <nav className="flex items-center gap-1.5 text-xs text-mirai-text-secondary min-w-0">
        <Link href="/" className="hover:text-archive-accent shrink-0">
          ホーム
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <Link href="/bills" className="hover:text-archive-accent shrink-0">
          議案一覧
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <span className="text-mirai-text font-medium truncate">
          {bill.title}
        </span>
      </nav>
      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          type="button"
          size="sm"
          variant={detailStyle === "standard" ? "default" : "outline"}
          onClick={() => setDetailStyle("standard")}
        >
          標準レイアウト
        </Button>
        <Button
          type="button"
          size="sm"
          variant={detailStyle === "compact" ? "default" : "outline"}
          onClick={() => setDetailStyle("compact")}
        >
          コンパクトカード型
        </Button>
      </div>
    </div>
  );

  if (detailStyle === "compact") {
    return (
      <div className={wrapperClass}>
        {styleSwitcher}
        <div className={cn("flex flex-col gap-6", innerPadClass)}>
          <div className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-archive-pill-bg px-3 py-1 text-xs font-bold text-archive-pill-text">
                {bill.statusLabel}
              </span>
              <span className="text-xs font-medium text-primary-accent">
                {bill.tagLabel}
              </span>
              <span className="text-xs text-mirai-text-muted">
                {bill.formalName}
              </span>
            </div>
            <h1 className="font-rounded text-xl sm:text-2xl font-bold text-mirai-text leading-snug">
              {bill.title}
            </h1>
            <p className="text-sm text-mirai-text-secondary leading-relaxed">
              {bill.summary}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2 rounded-2xl bg-mirai-surface p-3 text-center text-xs">
              <div className="flex flex-col items-center gap-1 text-archive-accent-deep font-medium">
                <CheckCircle2 className="size-4" />
                <span>議案上程</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-archive-accent-deep font-medium">
                <CheckCircle2 className="size-4" />
                <span>委員会審査</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-mirai-text font-bold">
                <CheckCircle2 className="size-4 text-archive-accent" />
                <span>本会議採決</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white border border-mirai-border p-5 flex flex-col gap-2.5">
              <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
                <FileText className="size-4 text-archive-accent" />
                暮らしへの主なポイント
              </h2>
              <ul className="list-disc pl-5 text-xs sm:text-sm text-mirai-text-secondary space-y-1.5 leading-relaxed">
                {bill.impactPoints.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-white border border-mirai-border p-5 flex flex-col gap-2.5">
              <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
                <MessageSquareText className="size-4 text-archive-accent" />
                議会での主な論点
              </h2>
              <ul className="list-disc pl-5 text-xs sm:text-sm text-mirai-text-secondary space-y-1.5 leading-relaxed">
                {bill.discussionPoints.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          <BillDiscussionSection municipality={municipality} compact />

          <div className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-rounded text-lg font-bold text-mirai-text">
                {stanceMode === "faction"
                  ? "会派別の賛否"
                  : stanceMode === "member"
                    ? "各議員の賛否"
                    : "議決結果（賛否内訳不明）"}
              </h2>
              {stanceSwitcher}
            </div>
            {renderStanceBody(true)}
          </div>

          <div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/bills">
                <ArrowLeft className="size-3.5" />
                議案一覧に戻る
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      {styleSwitcher}

      {/* BillDetailHeader 相当 */}
      <div
        className={cn(
          "mb-8 bg-white",
          isArchiveLayout
            ? "rounded-[28px] overflow-hidden pc:px-4"
            : "rounded-b-4xl"
        )}
      >
        <div className="px-4 sm:px-6 pt-8 mb-3">
          <h1 className="text-2xl font-bold text-mirai-text mb-3 leading-snug">
            {bill.title}
          </h1>
          <div className="flex flex-row items-center gap-4">
            <span className="rounded-full bg-archive-pill-bg px-3 py-1 text-xs font-bold text-archive-pill-text w-fit">
              {bill.statusLabel}
            </span>
            <span className="text-xs font-medium text-mirai-text-secondary">
              2026.09.02 提出
            </span>
          </div>
        </div>

        <div className="px-4 sm:px-6 pb-8">
          <p className="mb-4 text-sm sm:text-base leading-relaxed text-mirai-text">
            {bill.summary}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="rounded-full bg-mirai-surface-grouped px-3 py-1 text-xs font-medium text-primary-accent">
              #{bill.tagLabel}
            </span>
          </div>

          <p className="text-sm text-mirai-text-secondary font-medium mb-4">
            {bill.formalName}
          </p>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mirai-border bg-white px-3.5 py-1.5 text-xs font-medium text-mirai-text">
              <Share2 className="size-3.5" />
              この議案をシェア
            </span>
          </div>
        </div>
      </div>

      <div className={cn("flex flex-col gap-8", innerPadClass)}>
        {/* 👉 審議のステータス（BillStatusProgress 相当） */}
        <div>
          <h2 className="text-[22px] font-bold text-mirai-text mb-4">
            👉 審議のステータス
          </h2>
          <div className="bg-white rounded-lg border border-mirai-border p-6">
            <div className="flex flex-col items-center gap-7">
              {/* グラデーション吹き出しバッジ */}
              <div className="w-full max-w-md relative">
                <div className="w-full text-center bg-mirai-gradient rounded-lg px-4 py-3.5">
                  <span className="text-base font-medium text-mirai-text">
                    {statusMessage}
                  </span>
                </div>
                <div
                  className="mx-auto w-0 h-0"
                  style={{
                    borderLeft: "7.5px solid transparent",
                    borderRight: "7.5px solid transparent",
                    borderTop: "7.5px solid var(--color-mirai-progress-fill)",
                  }}
                />
              </div>

              {/* 4ステッププログレスライン */}
              <div className="relative w-full max-w-md">
                <div className="absolute top-[5.5px] left-0 w-full h-[1px] bg-mirai-border" />
                <div
                  className="absolute top-[5px] left-0 h-0.5 bg-primary transition-all duration-300"
                  style={{ width: `${progressWidth}%` }}
                />
                <div className="relative flex justify-around">
                  {BILL_PROGRESS_STEPS.map((label, idx) => {
                    const stepNumber = idx + 1;
                    const isActive = stepNumber <= currentStep;
                    const isCurrent = stepNumber === currentStep;
                    return (
                      <div key={label} className="flex flex-col items-center">
                        <div
                          className={cn(
                            "w-3 h-3 rounded-full border transition-all",
                            isActive
                              ? "bg-primary border-primary"
                              : "bg-mirai-border border-mirai-border"
                          )}
                        >
                          {isCurrent && (
                            <div className="w-5 h-5 bg-primary rounded-full -mt-[5px] -ml-[5px]" />
                          )}
                        </div>
                        <span
                          className={cn(
                            "mt-2 text-xs sm:text-sm leading-5 whitespace-pre-line text-center",
                            isActive ? "text-mirai-text" : "text-mirai-text-muted"
                          )}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BillContent 相当（白カード縦積み） */}
        <div className="flex flex-col gap-6">
          <section className="bg-white px-5 py-7 rounded-md border border-mirai-border/60">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-mirai-text mb-4">
              💡 暮らしへの主なポイント
            </h2>
            <ul className="list-disc pl-6 text-sm sm:text-base text-mirai-text space-y-3 leading-relaxed">
              {bill.impactPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>

          <section className="bg-white px-5 py-7 rounded-md border border-mirai-border/60">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-mirai-text mb-4">
              ⚖️ 議会での主な論点
            </h2>
            <ul className="list-disc pl-6 text-sm sm:text-base text-mirai-text space-y-3 leading-relaxed">
              {bill.discussionPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* 💬 定例会での質疑・議論（議論の要約＋アコーディオン内チャット/タイムライン切替） */}
        <BillDiscussionSection municipality={municipality} />

        {/* 🗳️ 賛否セクション（会派別 / 各議員別 / 可否のみ・不明の3パターン切替） */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[22px] font-bold text-mirai-text">
              {stanceMode === "faction"
                ? "🗳️ 会派の賛否"
                : stanceMode === "member"
                  ? "🗳️ 各議員の賛否"
                  : "🗳️ 議決結果（賛否内訳不明）"}
            </h2>
            {stanceSwitcher}
          </div>
          {renderStanceBody(false)}
        </div>

        {/* 出典・免責事項（BillDisclaimer 相当） */}
        <div className="rounded-xl bg-mirai-surface-grouped p-4 text-xs text-mirai-text-secondary leading-relaxed">
          本ページの解説は {municipality.councilName}{" "}
          の公式議案資料をもとにわかりやすく要約したものです。正確な条文や議決結果の詳細は公式サイトをご確認ください。
        </div>

        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/bills">
              <ArrowLeft className="size-3.5" />
              議案一覧に戻る
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function inferQuestionTheme(text: string): string {
  if (/子育て|通学|児童|学校|教育|給食/.test(text)) return "子育て・教育";
  if (/防災|避難|安全|防犯|災害/.test(text)) return "防災・安全";
  if (/交通|バス|道路|まち|駅|観光/.test(text)) return "公共交通・まちづくり";
  if (/医療|福祉|高齢|介護|健康/.test(text)) return "医療・福祉";
  return "行財政・デジタル";
}

function QuestionsListPreview({
  homeLayout,
  municipality,
  features,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
}) {
  const [groupBy, setGroupBy] = useState<"theme" | "speaker">("theme");

  const themeGroups = useMemo(() => {
    const map = new Map<
      string,
      Array<{
        id: string;
        topicTitle: string;
        questionSummary?: string;
        answerSummary?: string;
        questionerName: string;
        questionType: string;
      }>
    >();
    for (const q of SAMPLE_QUESTIONS) {
      const topics =
        q.topics.length > 0
          ? q.topics
          : [{ title: q.summary ?? "一般質問", question_summary: "", answer_summary: "" }];
      for (const topic of topics) {
        const theme = inferQuestionTheme(`${topic.title} ${q.summary ?? ""}`);
        const list = map.get(theme) ?? [];
        list.push({
          id: q.id,
          topicTitle: topic.title,
          questionSummary: topic.question_summary,
          answerSummary: topic.answer_summary,
          questionerName: q.questioner_name,
          questionType: questionTypeLabel(q.question_type),
        });
        map.set(theme, list);
      }
    }
    return Array.from(map.entries());
  }, []);

  if (!features.generalQuestions) {
    return (
      <DisabledFeatureNotice
        featureLabel="一般質問・代表質問"
        homeLayout={homeLayout}
      />
    );
  }

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SubpageHeader
          title="代表質問・一般質問"
          description={`${municipality.councilName}の本会議で行われた質問と答弁の要旨です（原文は公式会議録への出典リンクで案内）。`}
          breadcrumbLabel="一般質問"
        />
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            size="sm"
            variant={groupBy === "theme" ? "default" : "outline"}
            onClick={() => setGroupBy("theme")}
          >
            <Tag className="size-3.5" />
            テーマ別
          </Button>
          <Button
            type="button"
            size="sm"
            variant={groupBy === "speaker" ? "default" : "outline"}
            onClick={() => setGroupBy("speaker")}
          >
            <User className="size-3.5" />
            議員別（人毎）
          </Button>
        </div>
      </div>

      {groupBy === "theme" ? (
        <div className="flex flex-col gap-5">
          {themeGroups.map(([theme, items]) => (
            <section
              key={theme}
              className="rounded-[24px] border border-mirai-border bg-white p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-archive-divider pb-2.5">
                <h2 className="font-rounded text-base sm:text-lg font-bold text-mirai-text flex items-center gap-2">
                  <span className="inline-block size-2.5 rounded-full bg-archive-accent" />
                  {theme}
                </h2>
                <span className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-xs font-medium text-archive-accent-deep">
                  {items.length}件
                </span>
              </div>

              <ul className="divide-y divide-archive-divider">
                {items.map((item) => (
                  <li key={`${item.id}-${item.topicTitle}`} className="py-3 first:pt-1 last:pb-0">
                    <Link
                      href={`/questions/${item.id}`}
                      className="flex flex-col gap-1.5 rounded-xl p-2 -mx-2 hover:bg-archive-surface-tint transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 text-[11px] font-medium text-archive-pill-text">
                          {item.questionType}
                        </span>
                        <span className="text-xs font-bold text-mirai-text">
                          {item.questionerName} 議員
                        </span>
                      </div>
                      <p className="font-rounded text-sm font-bold text-mirai-text leading-snug">
                        {item.topicTitle}
                      </p>
                      {item.questionSummary && (
                        <p className="text-xs text-mirai-text-secondary leading-relaxed">
                          <span className="font-bold text-mirai-text">質問: </span>
                          {item.questionSummary}
                        </p>
                      )}
                      {item.answerSummary && (
                        <p className="text-xs text-mirai-text-secondary leading-relaxed">
                          <span className="font-bold text-archive-accent-deep">答弁: </span>
                          {item.answerSummary}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                        質問・答弁の詳細を見る
                        <ChevronRight className="size-3.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {SAMPLE_QUESTIONS.map((q) => (
            <Link
              key={q.id}
              href={`/questions/${q.id}`}
              className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-2.5 hover:bg-archive-surface-tint transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-archive-pill-bg px-2.5 py-0.5 text-xs font-medium text-archive-pill-text">
                    {questionTypeLabel(q.question_type)}
                  </span>
                  <span className="text-sm font-bold text-mirai-text">
                    {q.questioner_name} 議員
                  </span>
                </div>
                <span className="text-xs text-mirai-text-secondary">
                  令和8年 6月定例会
                </span>
              </div>

              {q.summary && (
                <p className="text-sm text-mirai-text leading-relaxed">
                  {q.summary}
                </p>
              )}

              {q.topics.length > 0 && (
                <ul className="mt-1 flex flex-col gap-1.5 border-t border-archive-divider pt-2.5">
                  {q.topics.map((topic) => (
                    <li
                      key={topic.title}
                      className="text-xs text-mirai-text-secondary flex items-start gap-2"
                    >
                      <span className="mt-1 size-1.5 rounded-full bg-archive-accent shrink-0" />
                      <span>{topic.title}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex justify-end">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                  質問・答弁の詳細を見る
                  <ChevronRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const SAMPLE_COMMITTEE_ARCHIVES = [
  {
    slug: "somu",
    name: "総務企画委員会",
    typeLabel: "常任委員会",
    meetingCount: 8,
    latestMeetingDate: "2026-08-18",
    pastMeetings: [
      {
        id: "cm-1",
        meetingDate: "2026-08-18",
        topics: [
          "オンライン申請の対象手続き拡大について",
          "防災無線・LINE通知の連携改善",
        ],
      },
      {
        id: "cm-1",
        meetingDate: "2026-06-15",
        topics: [
          "公共施設の老朽化対策と再配置計画",
          "自治体DX推進計画の中間評価",
        ],
      },
      {
        id: "cm-1",
        meetingDate: "2026-03-12",
        topics: ["新年度一般会計予算（総務費）の審査"],
      },
    ],
  },
  {
    slug: "bunkyo",
    name: "文教厚生委員会",
    typeLabel: "常任委員会",
    meetingCount: 7,
    latestMeetingDate: "2026-08-12",
    pastMeetings: [
      {
        id: "cm-2",
        meetingDate: "2026-08-12",
        topics: ["学校体育館への空調設備導入スケジュール"],
      },
      {
        id: "cm-2",
        meetingDate: "2026-06-11",
        topics: [
          "放課後児童クラブの定員拡充と支援員確保",
          "休日夜間診療所の運営体制",
        ],
      },
    ],
  },
  {
    slug: "kensetsu",
    name: "建設環境委員会",
    typeLabel: "常任委員会",
    meetingCount: 6,
    latestMeetingDate: "2026-07-28",
    pastMeetings: [
      {
        id: "cm-1",
        meetingDate: "2026-07-28",
        topics: [
          "地域公共交通（コミュニティバス）の路線見直し",
          "通学路の歩道整備進捗",
        ],
      },
    ],
  },
  {
    slug: "yosan",
    name: "予算特別委員会",
    typeLabel: "特別委員会",
    meetingCount: 4,
    latestMeetingDate: "2026-03-19",
    pastMeetings: [
      {
        id: "cm-1",
        meetingDate: "2026-03-19",
        topics: ["令和8年度当初予算案の総括質疑"],
      },
    ],
  },
];

function CommitteesListPreview({
  homeLayout,
  municipality,
  features,
  viewStyle,
  setViewStyle,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  viewStyle: DesignCatalogChoices["committeesListStyle"];
  setViewStyle: (next: DesignCatalogChoices["committeesListStyle"]) => void;
}) {
  const [selectedArchiveSlug, setSelectedArchiveSlug] = useState<string | null>(
    null
  );
  const [selectedCommittee, setSelectedCommittee] = useState<string>("すべて");
  const [selectedYear, setSelectedYear] = useState<string>("すべて");
  const committeeNames = useMemo(
    () => [
      "すべて",
      ...Array.from(new Set(SAMPLE_COMMITTEES.map((c) => c.committeeName))),
    ],
    []
  );

  if (!features.committeeMinutes) {
    return (
      <DisabledFeatureNotice
        featureLabel="委員会議事録"
        homeLayout={homeLayout}
      />
    );
  }

  const filtered =
    selectedCommittee === "すべて"
      ? SAMPLE_COMMITTEES
      : SAMPLE_COMMITTEES.filter((c) => c.committeeName === selectedCommittee);

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-8"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-8";

  const selectedArchive = selectedArchiveSlug
    ? SAMPLE_COMMITTEE_ARCHIVES.find((a) => a.slug === selectedArchiveSlug) ??
    null
    : null;

  const modeSwitcher = (
    <div className="flex items-center gap-1.5 shrink-0">
      <Button
        type="button"
        size="sm"
        variant={viewStyle === "archive" ? "default" : "outline"}
        onClick={() => {
          setViewStyle("archive");
          setSelectedArchiveSlug(null);
        }}
      >
        標準レイアウト（アーカイブ型）
      </Button>
      <Button
        type="button"
        size="sm"
        variant={viewStyle === "filter" ? "default" : "outline"}
        onClick={() => {
          setViewStyle("filter");
          setSelectedArchiveSlug(null);
        }}
      >
        会議一覧フィルタ型
      </Button>
    </div>
  );

  // 標準レイアウト内で個別委員会の過去開催履歴を開いた状態（CommitteeArchiveView 相当）
  if (viewStyle === "archive" && selectedArchive) {
    return (
      <div className={containerClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="px-0 text-mirai-text-muted hover:text-mirai-text"
            onClick={() => setSelectedArchiveSlug(null)}
          >
            <ArrowLeft className="size-3.5" />
            委員会一覧へ戻る
          </Button>
          {modeSwitcher}
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-2">
          <span className="text-xs font-medium text-primary-accent bg-white/70 rounded-full px-3 py-1 w-fit">
            {selectedArchive.typeLabel}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-mirai-text leading-snug">
            {selectedArchive.name}
          </h1>
          <p className="text-sm text-mirai-text-secondary">
            開催日ごとに、話し合われた議題を新しい順に並べています（全
            {selectedArchive.meetingCount}回開催）。
          </p>
        </div>

        <ul className="flex flex-col gap-4">
          {selectedArchive.pastMeetings.map((m, idx) => (
            <li key={`${m.meetingDate}-${idx}`}>
              <Link
                href={`/committees/${selectedArchive.slug}/${m.id}`}
                className="block rounded-2xl border border-mirai-border bg-white p-5 hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-mirai-text">
                  <CalendarDays className="size-4 text-primary-accent" />
                  {formatJapaneseDate(m.meetingDate)}
                </div>
                <ol className="mt-3 space-y-1.5">
                  {m.topics.map((t, tIdx) => (
                    <li
                      key={t}
                      className="flex gap-2 text-sm text-mirai-text-secondary leading-relaxed"
                    >
                      <span className="shrink-0 text-mirai-text-muted">
                        {tIdx + 1}.
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-accent">
                  くわしく見る
                  <ChevronRight className="size-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (viewStyle === "archive") {
    const archiveTypes = ["常任委員会", "特別委員会"] as const;
    return (
      <div className={containerClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav className="flex items-center gap-1.5 text-xs text-mirai-text-secondary">
            <Link href="/" className="hover:text-archive-accent">
              ホーム
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-mirai-text font-medium">委員会</span>
          </nav>
          {modeSwitcher}
        </div>

        <header className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-accent bg-white/70 rounded-full px-3 py-1 w-fit">
            <Landmark className="size-3.5" />
            委員会アーカイブ
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-mirai-text leading-snug">
            委員会で話し合われたこと
          </h1>
          <p className="text-sm text-mirai-text-secondary leading-relaxed">
            {municipality.councilName}
            には、テーマごとにくわしく議論する「委員会」があります。それぞれの委員会でどんな議題が話し合われたのかを、会議ごとに記録して残していきます。
          </p>
        </header>

        {/* 最近の委員会 */}
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-mirai-text">最近の委員会</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {SAMPLE_COMMITTEES.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/committees/${m.committeeSlug}/${m.id}`}
                  className="flex h-full flex-col rounded-2xl border border-mirai-border bg-white p-5 hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-mirai-text-muted">
                    <CalendarDays className="size-3.5" />
                    {formatJapaneseDate(m.meetingDate)}
                    <span className="text-xs text-primary-accent bg-mirai-gradient-end rounded-full px-2 py-0.5 font-medium">
                      常任委員会
                    </span>
                  </div>
                  <div className="mt-2 font-bold text-mirai-text">
                    {m.committeeName}
                  </div>
                  <ul className="mt-2 space-y-1">
                    {m.topics.map((t) => (
                      <li
                        key={t.id}
                        className="flex gap-1.5 text-sm text-mirai-text-secondary leading-relaxed"
                      >
                        <span className="shrink-0 text-mirai-text-muted">
                          ・
                        </span>
                        <span>{t.title}</span>
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto pt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-accent">
                    くわしく見る
                    <ChevronRight className="size-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 種別ごとの委員会アーカイブ（クリックで過去開催一覧へ） */}
        {archiveTypes.map((typeLabel) => {
          const items = SAMPLE_COMMITTEE_ARCHIVES.filter(
            (a) => a.typeLabel === typeLabel
          );
          if (items.length === 0) return null;
          return (
            <section key={typeLabel} className="flex flex-col gap-4">
              <h2 className="text-lg font-bold text-mirai-text">{typeLabel}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {items.map((a) => (
                  <li key={a.slug}>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full h-auto justify-between gap-2 rounded-2xl border border-mirai-border bg-white p-4 text-left hover:border-primary/50 hover:bg-white hover:shadow-md transition-all"
                      onClick={() => setSelectedArchiveSlug(a.slug)}
                    >
                      <div>
                        <div className="font-bold text-mirai-text text-base">
                          {a.name}
                        </div>
                        <div className="mt-1 text-xs font-normal text-mirai-text-muted">
                          {a.meetingCount}回開催・最新{" "}
                          {formatJapaneseDate(a.latestMeetingDate)}
                        </div>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-primary-accent" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SubpageHeader
          title="委員会の話し合い"
          description={`${municipality.councilName}の各常任委員会・特別委員会で話し合われた議題の要約です。委員会名と年度で過去の開催も絞り込めます。`}
          breadcrumbLabel="委員会"
        />
        {modeSwitcher}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {committeeNames.map((name) => (
            <Button
              key={name}
              type="button"
              size="sm"
              variant={selectedCommittee === name ? "default" : "outline"}
              onClick={() => setSelectedCommittee(name)}
            >
              {name}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {["すべて", "令和8年", "令和7年"].map((yr) => (
            <Button
              key={yr}
              type="button"
              size="sm"
              variant={selectedYear === yr ? "default" : "outline"}
              onClick={() => setSelectedYear(yr)}
            >
              {yr}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((meeting) => (
          <Link
            key={meeting.id}
            href={`/committees/${meeting.committeeSlug}/${meeting.id}`}
            className="rounded-[22px] border border-mirai-border bg-white p-5 flex flex-col gap-2.5 hover:bg-archive-surface-tint transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-mirai-text">
                <Users className="size-4 text-archive-accent" />
                {meeting.committeeName}
              </span>
              <span className="text-xs text-mirai-text-secondary">
                {formatJapaneseDate(meeting.meetingDate)}
              </span>
            </div>
            <h2 className="font-rounded text-base font-bold text-mirai-text">
              {meeting.topics[0]?.title ?? meeting.title}
            </h2>
            {meeting.summary && (
              <p className="text-xs sm:text-sm text-mirai-text-secondary leading-relaxed">
                {meeting.summary}
              </p>
            )}
            <div className="mt-auto pt-2 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex flex-wrap gap-1.5">
                {meeting.topics.map((t) => (
                  <span
                    key={t.title}
                    className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-[11px] text-archive-accent-deep"
                  >
                    {t.title}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                詳細を見る
                <ChevronRight className="size-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function PressConferencesListPreview({
  homeLayout,
  municipality,
  features,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
}) {
  if (!features.pressConferences) {
    return (
      <DisabledFeatureNotice
        featureLabel="首長記者会見"
        homeLayout={homeLayout}
      />
    );
  }

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <SubpageHeader
        title={`${municipality.executiveTitle}記者会見`}
        description={`${municipality.executiveTitle}の定例記者会見での発表内容や質疑応答のポイントをまとめています。`}
        breadcrumbLabel={`${municipality.executiveTitle}会見`}
      />

      {/* 最新の会見ハイライト */}
      <Link
        href={`/press-conferences/${SAMPLE_LATEST_CONFERENCE.slug}`}
        className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-3 hover:bg-archive-surface-tint transition-colors"
      >
        <div className="flex items-center gap-2 text-xs text-archive-accent font-bold">
          <Megaphone className="size-4" />
          <span>最新の定例記者会見</span>
          <span className="text-mirai-text-secondary font-normal">
            （{formatJapaneseDatePlain(SAMPLE_LATEST_CONFERENCE.heldAt)}）
          </span>
        </div>
        <h2 className="font-rounded text-lg font-bold text-mirai-text">
          {formatJapaneseDatePlain(SAMPLE_LATEST_CONFERENCE.heldAt)}{" "}
          {municipality.executiveTitle}定例記者会見
        </h2>
        <ul className="flex flex-col gap-1.5">
          {SAMPLE_LATEST_CONFERENCE.topics.map((topic) => (
            <li
              key={topic.id}
              className="text-sm text-mirai-text flex items-start gap-2"
            >
              <span className="mt-1.5 size-1.5 rounded-full bg-archive-accent shrink-0" />
              <span>{topic.title}</span>
            </li>
          ))}
        </ul>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
          発表内容・質疑応答の詳細を見る
          <ChevronRight className="size-3.5" />
        </span>
      </Link>

      {/* 過去の会見一覧 */}
      <div className="rounded-2xl bg-white border border-mirai-border divide-y divide-mirai-border">
        {SAMPLE_PRESS_CONFERENCES.map((pc) => (
          <Link
            key={pc.id}
            href={`/press-conferences/${pc.slug}`}
            className="p-4 flex items-center justify-between gap-3 hover:bg-archive-surface-tint transition-colors"
          >
            <div className="flex items-center gap-3">
              <Calendar className="size-4 text-mirai-text-muted shrink-0" />
              <span className="font-bold text-sm text-mirai-text">
                {formatJapaneseDatePlain(pc.heldAt)} 定例記者会見
              </span>
            </div>
            <ChevronRight className="size-4 text-mirai-text-muted shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function SearchPreview({
  homeLayout,
  municipality,
  features,
  initialQuery = "",
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const themes = useMemo(
    () => buildTopThemes(municipality.governmentTerm),
    [municipality.governmentTerm]
  );

  if (!features.search) {
    return (
      <DisabledFeatureNotice
        featureLabel="横断検索・テーマ"
        homeLayout={homeLayout}
      />
    );
  }

  const trimmed = query.trim();

  const matchingBills = features.bills
    ? ALL_SAMPLE_BILLS.filter(
      (b) =>
        !trimmed ||
        b.title.includes(trimmed) ||
        b.summary.includes(trimmed) ||
        b.tagLabel.includes(trimmed)
    )
    : [];
  const matchingQuestions = features.generalQuestions
    ? SAMPLE_QUESTIONS.filter(
      (q) =>
        !trimmed ||
        (q.summary ?? "").includes(trimmed) ||
        q.topics.some((t) => t.title.includes(trimmed))
    )
    : [];
  const matchingCommittees = features.committeeMinutes
    ? SAMPLE_COMMITTEES.filter(
      (c) =>
        !trimmed ||
        c.committeeName.includes(trimmed) ||
        (c.summary ?? "").includes(trimmed) ||
        c.topics.some((t) => t.title.includes(trimmed))
    )
    : [];

  const totalHits =
    matchingBills.length + matchingQuestions.length + matchingCommittees.length;

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <SubpageHeader
        title="議会を横断してさがす"
        description="ON にしているパーツ（議案・一般質問・委員会）をまとめてキーワード検索できます。"
        breadcrumbLabel="さがす"
      />

      <div className="rounded-2xl bg-white border border-mirai-border p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2 rounded-full border border-mirai-border bg-mirai-surface px-4 py-2">
          <Search className="size-4 text-mirai-text-muted shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="キーワードを入力（例：子育て、防災、交通）"
            className="w-full bg-transparent text-sm text-mirai-text outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {themes.map((theme) => (
            <Button
              key={theme.slug}
              type="button"
              size="sm"
              variant={query === theme.label ? "default" : "outline"}
              onClick={() =>
                setQuery(query === theme.label ? "" : theme.label.split("・")[0])
              }
            >
              {theme.label}
            </Button>
          ))}
        </div>
      </div>

      <p className="text-xs text-mirai-text-secondary">
        {trimmed ? `「${trimmed}」の検索結果: ` : "全件表示: "}
        <span className="font-bold text-mirai-text">{totalHits}件</span>
      </p>

      <div className="flex flex-col gap-3">
        {matchingBills.map((b) => (
          <Link
            key={`bill-${b.id}`}
            href={`/bills/${b.id}`}
            className="rounded-2xl border border-mirai-border bg-white p-4 flex flex-col gap-1 hover:bg-archive-surface-tint transition-colors"
          >
            <span className="text-[11px] font-bold text-primary-accent">
              議案 · {b.tagLabel}
            </span>
            <span className="text-sm font-bold text-mirai-text">{b.title}</span>
            <span className="text-xs text-mirai-text-secondary">
              {b.summary}
            </span>
          </Link>
        ))}

        {matchingQuestions.map((q) => (
          <Link
            key={`q-${q.id}`}
            href="/questions"
            className="rounded-2xl border border-mirai-border bg-white p-4 flex flex-col gap-1 hover:bg-archive-surface-tint transition-colors"
          >
            <span className="text-[11px] font-bold text-archive-accent">
              一般質問 · {q.questioner_name} 議員
            </span>
            <span className="text-sm font-bold text-mirai-text">
              {q.topics[0]?.title ?? q.summary}
            </span>
          </Link>
        ))}

        {matchingCommittees.map((c) => (
          <Link
            key={`c-${c.id}`}
            href="/committees"
            className="rounded-2xl border border-mirai-border bg-white p-4 flex flex-col gap-1 hover:bg-archive-surface-tint transition-colors"
          >
            <span className="text-[11px] font-bold text-archive-beige-text">
              委員会 · {c.committeeName}
            </span>
            <span className="text-sm font-bold text-mirai-text">
              {c.topics[0]?.title ?? c.title}
            </span>
          </Link>
        ))}

        {totalHits === 0 && (
          <div className="rounded-2xl border border-mirai-border bg-white p-6 text-center text-xs text-mirai-text-secondary">
            一致するサンプルデータがありませんでした。別のキーワードやテーマをお試しください。
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionDetailPreview({
  homeLayout,
  municipality,
  features,
  selectedId,
  viewStyle,
  setViewStyle,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  selectedId?: string;
  viewStyle: DesignCatalogChoices["questionDetailStyle"];
  setViewStyle: (next: DesignCatalogChoices["questionDetailStyle"]) => void;
}) {
  if (!features.generalQuestions) {
    return (
      <DisabledFeatureNotice
        featureLabel="一般質問・代表質問"
        homeLayout={homeLayout}
      />
    );
  }

  const question =
    SAMPLE_QUESTIONS.find((q) => q.id === selectedId) ?? SAMPLE_QUESTIONS[0];
  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav className="flex items-center gap-1.5 text-xs text-mirai-text-secondary">
          <Link href="/" className="hover:text-archive-accent">
            ホーム
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/questions" className="hover:text-archive-accent">
            一般質問
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-mirai-text font-medium">
            {question.questioner_name} 議員
          </span>
        </nav>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={viewStyle === "chat" ? "default" : "outline"}
            onClick={() => setViewStyle("chat")}
          >
            チャット形式
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewStyle === "card" ? "default" : "outline"}
            onClick={() => setViewStyle("card")}
          >
            カード要約形式
          </Button>
        </div>
      </div>

      {/* 質問者ヘッダー */}
      <div className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-primary-accent">
            {questionTypeLabel(question.question_type)}
          </span>
          <span className="text-xs text-mirai-text-secondary">
            令和8年 6月定例会（{municipality.councilName}）
          </span>
        </div>
        <h1 className="font-rounded text-xl sm:text-2xl font-bold text-mirai-text">
          {question.questioner_name} 議員の質問と答弁
        </h1>
        {question.questioner_party && (
          <p className="text-xs text-mirai-text-secondary">
            所属会派: {question.questioner_party}
          </p>
        )}
        {question.summary && (
          <p className="text-sm text-mirai-text leading-relaxed">
            {question.summary}
          </p>
        )}
      </div>

      {viewStyle === "chat" ? (
        /* QuestionChatView 相当（吹き出しチャット形式） */
        <div className="rounded-2xl border border-mirai-border bg-white p-5 sm:p-6 flex flex-col gap-8">
          {question.topics.map((topic, idx) => (
            <div key={`${topic.title}-${idx}`} className="flex flex-col gap-3">
              <p className="text-center text-xs font-medium text-mirai-text-secondary bg-mirai-surface-muted rounded-full px-3.5 py-1 mx-auto">
                {topic.title}
              </p>

              {/* 議員の質問（右吹き出し） */}
              <div className="flex items-end justify-end gap-2">
                <div className="max-w-[78%] bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-4 py-3">
                  <p className="text-sm leading-relaxed">
                    {topic.question_summary ||
                      "現状の課題と今後の具体的なスケジュールについて見解を求めました。"}
                  </p>
                </div>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <User className="size-4" />
                </div>
              </div>

              {/* 執行部の答弁（左吹き出し） */}
              <div className="flex items-end gap-2">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mirai-surface-muted border border-mirai-border">
                  <MessageCircle className="size-4 text-mirai-text-secondary" />
                </div>
                <div className="max-w-[78%]">
                  <p className="mb-1 text-xs text-mirai-text-secondary">
                    {topic.answerer_role || `${municipality.executiveTitle}・担当局長`}
                    {topic.answerer_name ? `　${topic.answerer_name}` : ""}
                  </p>
                  <div className="rounded-2xl rounded-bl-sm bg-mirai-surface border border-mirai-border px-4 py-3">
                    <p className="text-sm leading-relaxed text-mirai-text">
                      {topic.answer_summary ||
                        "関係部署と連携して実態把握を進め、次年度予算での反映を検討する旨を答弁しました。"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* カード要約形式 */
        <div className="flex flex-col gap-4">
          {question.topics.map((topic, idx) => (
            <section
              key={topic.title}
              className="rounded-2xl bg-white border border-mirai-border p-5 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-xs font-bold text-archive-accent-deep">
                  質問 {idx + 1}
                </span>
                <h2 className="font-rounded text-base font-bold text-mirai-text">
                  {topic.title}
                </h2>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="rounded-xl bg-mirai-surface p-3.5">
                  <p className="text-xs font-bold text-mirai-text mb-1">
                    {question.questioner_name} 議員（質問の要旨）
                  </p>
                  <p className="text-sm text-mirai-text-secondary leading-relaxed">
                    {topic.question_summary ||
                      "現状の課題と今後の具体的なスケジュールについて見解を求めました。"}
                  </p>
                </div>
                <div className="rounded-xl bg-archive-surface-tint/70 p-3.5">
                  <p className="text-xs font-bold text-archive-accent-deep mb-1">
                    {municipality.executiveTitle}・執行部（答弁の要旨）
                  </p>
                  <p className="text-sm text-mirai-text leading-relaxed">
                    {topic.answer_summary ||
                      "関係部署と連携して実態把握を進め、次年度予算での反映を検討する旨を答弁しました。"}
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link href="/questions">
            <ArrowLeft className="size-3.5" />
            一般質問一覧に戻る
          </Link>
        </Button>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
          公式会議録で発言全文を確認
          <ExternalLink className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function CommitteeDetailPreview({
  homeLayout,
  municipality,
  features,
  selectedId,
  viewStyle,
  setViewStyle,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  selectedId?: string;
  viewStyle: DesignCatalogChoices["committeeDetailStyle"];
  setViewStyle: (next: DesignCatalogChoices["committeeDetailStyle"]) => void;
}) {
  if (!features.committeeMinutes) {
    return (
      <DisabledFeatureNotice
        featureLabel="委員会議事録"
        homeLayout={homeLayout}
      />
    );
  }

  const meeting =
    SAMPLE_COMMITTEES.find((c) => c.id === selectedId) ?? SAMPLE_COMMITTEES[0];
  const transcriptHref = `/committees/${meeting.committeeSlug}/${meeting.id}/transcript`;
  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  const sampleSpeakers = ["佐藤 委員", "鈴木 委員", "担当課長"];

  const topBar = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link
        href="/committees"
        className="inline-flex items-center gap-1 text-sm text-mirai-text-muted hover:text-mirai-text"
      >
        <ArrowLeft className="size-3.5" />
        {meeting.committeeName}の一覧へ戻る
      </Link>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={viewStyle === "standard" ? "default" : "outline"}
          onClick={() => setViewStyle("standard")}
        >
          標準レイアウト
        </Button>
        <Button
          type="button"
          size="sm"
          variant={viewStyle === "simple" ? "default" : "outline"}
          onClick={() => setViewStyle("simple")}
        >
          シンプルカード型
        </Button>
      </div>
    </div>
  );

  if (viewStyle === "simple") {
    return (
      <div className={containerClass}>
        {topBar}

        <div className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-archive-pill-bg px-3 py-1 text-xs font-bold text-archive-pill-text">
              <Users className="size-3.5" />
              {meeting.committeeName}
            </span>
            <span className="text-xs text-mirai-text-secondary">
              {formatJapaneseDate(meeting.meetingDate)} 開催
            </span>
            {(meeting.speechCount ?? 0) > 0 && (
              <span className="text-xs text-mirai-text-muted">
                発言数: {meeting.speechCount}件
              </span>
            )}
          </div>
          <h1 className="font-rounded text-xl sm:text-2xl font-bold text-mirai-text">
            {meeting.title}
          </h1>
          {meeting.summary && (
            <p className="text-sm text-mirai-text-secondary leading-relaxed">
              {meeting.summary}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="font-rounded text-lg font-bold text-mirai-text">
            話し合われた議題（{meeting.topics.length}件）
          </h2>
          {meeting.topics.map((topic, idx) => (
            <section
              key={topic.id}
              className="rounded-2xl bg-white border border-mirai-border p-5 flex flex-col gap-2.5"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-xs font-bold text-archive-accent-deep">
                  議題 {idx + 1}
                </span>
                <h3 className="font-rounded text-base font-bold text-mirai-text">
                  {topic.title}
                </h3>
              </div>
              <p className="text-sm text-mirai-text-secondary leading-relaxed">
                {topic.discussionSummary ??
                  `${municipality.councilName}の委員からは、市民への分かりやすい周知と実施後の効果検証を求める意見が挙がりました。担当課からは段階的な改善を進める方針が示されました。`}
              </p>
              <div>
                <Link
                  href={transcriptHref}
                  className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent hover:underline"
                >
                  わかりやすいやり取りを読む
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </section>
          ))}
        </div>

        <div className="rounded-2xl border border-mirai-border bg-white p-5">
          <Link
            href={transcriptHref}
            className="inline-flex items-center gap-2 font-bold text-primary-accent hover:underline"
          >
            <FileText className="size-4" />
            わかりやすいやり取りを読む（{meeting.speechCount ?? 24}発言）
          </Link>
        </div>

        <div className="flex justify-end">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
            公式委員会記録（出典）を見る
            <ExternalLink className="size-3.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex flex-col gap-4">
        {topBar}

        {/* MeetingDetailView 相当 グラデーションヘッダー */}
        <div className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-2">
          <span className="text-xs font-medium text-primary-accent bg-white/70 rounded-full px-3 py-1 w-fit">
            常任委員会
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-mirai-text leading-snug">
            {meeting.committeeName}
          </h1>
          <p className="flex items-center gap-1.5 text-sm text-mirai-text-secondary">
            <CalendarDays className="size-4" />
            {formatJapaneseDate(meeting.meetingDate)} 開催
          </p>
          {meeting.summary && (
            <p className="mt-1 text-sm text-mirai-text-secondary leading-relaxed">
              {meeting.summary}
            </p>
          )}
        </div>
      </div>

      {/* この日に話し合われた議題（左ボーダー＋番号丸バッジ＋発言者ピル） */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-mirai-text">
          この日に話し合われた議題
        </h2>
        <ol className="flex flex-col gap-4">
          {meeting.topics.map((topic) => (
            <li
              key={topic.id}
              className="rounded-2xl border-l-4 border-primary bg-white shadow-sm px-5 py-4"
            >
              <div className="flex items-start gap-3">
                <span className="shrink-0 mt-0.5 size-6 rounded-full bg-mirai-gradient-start text-primary-accent text-xs font-bold flex items-center justify-center">
                  {topic.topicOrder}
                </span>
                <h3 className="font-bold text-mirai-text leading-relaxed">
                  {topic.title}
                </h3>
              </div>
              <p className="mt-2 pl-9 text-sm text-mirai-text-secondary leading-relaxed">
                {topic.discussionSummary ??
                  `${municipality.councilName}の委員からは、市民への分かりやすい周知と実施後の効果検証を求める意見が挙がりました。担当課からは段階的な改善を進める方針が示されました。`}
              </p>
              <div className="mt-3 pl-9 flex items-start gap-1.5">
                <Users className="mt-1 size-3.5 shrink-0 text-mirai-text-muted" />
                <div className="flex flex-wrap gap-1.5">
                  {sampleSpeakers.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-mirai-surface-grouped px-2.5 py-0.5 text-xs text-mirai-text-secondary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-3 pl-9">
                <Link
                  href={transcriptHref}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary-accent hover:underline"
                >
                  わかりやすいやり取りを読む
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* チャット形式やり取りカード */}
      <div className="rounded-2xl border border-mirai-border bg-white p-5">
        <Link
          href={transcriptHref}
          className="inline-flex items-center gap-2 font-bold text-primary-accent hover:underline"
        >
          <FileText className="size-4" />
          わかりやすいやり取りを読む（{meeting.speechCount ?? 24}発言）
        </Link>
        <p className="mt-2 text-xs text-mirai-text-muted">
          チャット形式またはタイムライン形式で会議のやり取りをわかりやすく読めます。
        </p>
      </div>

      <div className="flex justify-end">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
          {municipality.councilName} 公式会議録を見る
          <ExternalLink className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

const SAMPLE_COMMITTEE_EXCHANGES = [
  {
    topicTitle: "オンライン申請の対象手続き拡大について",
    messages: [
      {
        id: "ex-1",
        side: "member" as const,
        speaker: "佐藤 委員",
        role: "総務企画委員会 委員",
        text: "スマートフォンから手続きできる申請が増えてきましたが、高齢の方など操作に不安がある住民へのサポート体制はどうなっていますか？",
      },
      {
        id: "ex-2",
        side: "admin" as const,
        speaker: "デジタル推進課長",
        role: "執行部",
        text: "区役所・支所の窓口に専任の案内スタッフを配置しているほか、地域公民館でのスマホ相談会を月2回開催しています。",
      },
      {
        id: "ex-3",
        side: "member" as const,
        speaker: "鈴木 委員",
        role: "総務企画委員会 委員",
        text: "相談会の参加人数や利用者の満足度は把握していますか。紙の申請書との併用期間についても教えてください。",
      },
      {
        id: "ex-4",
        side: "admin" as const,
        speaker: "デジタル推進課長",
        role: "執行部",
        text: "今年度は延べ420名が参加し、約9割から分かりやすかったと回答を得ています。紙の窓口申請も引き続き併用します。",
      },
    ],
  },
  {
    topicTitle: "防災無線・LINE通知の連携改善",
    messages: [
      {
        id: "ex-5",
        side: "member" as const,
        speaker: "佐藤 委員",
        role: "総務企画委員会 委員",
        text: "豪雨時に防災無線が聞き取りにくいという声があります。公式LINEやメール配信との同時発信は実現できますか？",
      },
      {
        id: "ex-6",
        side: "admin" as const,
        speaker: "危機管理室長",
        role: "執行部",
        text: "秋のシステム更新にあわせ、避難情報の自動同時配信と多言語での通知対応を導入する予定です。",
      },
    ],
  },
];

function CommitteeTranscriptPreview({
  homeLayout,
  municipality,
  features,
  selectedId,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  selectedId?: string;
}) {
  const [viewStyle, setViewStyle] = useState<"chat" | "timeline">("chat");

  if (!features.committeeMinutes) {
    return (
      <DisabledFeatureNotice
        featureLabel="委員会議事録"
        homeLayout={homeLayout}
      />
    );
  }

  const meeting =
    SAMPLE_COMMITTEES.find((c) => c.id === selectedId) ?? SAMPLE_COMMITTEES[0];
  const detailHref = `/committees/${meeting.committeeSlug}/${meeting.id}`;
  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-sm text-mirai-text-muted hover:text-mirai-text"
        >
          <ArrowLeft className="size-3.5" />
          {meeting.committeeName}の詳細へ戻る
        </Link>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={viewStyle === "chat" ? "default" : "outline"}
            onClick={() => setViewStyle("chat")}
          >
            チャット形式
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewStyle === "timeline" ? "default" : "outline"}
            onClick={() => setViewStyle("timeline")}
          >
            タイムライン形式
          </Button>
        </div>
      </div>

      {/* ヘッダー */}
      <div className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-5 flex flex-col gap-1.5">
        <span className="text-xs font-medium text-primary-accent bg-white/80 rounded-full px-3 py-0.5 w-fit">
          わかりやすいやり取り（要約）
        </span>
        <h1 className="text-lg sm:text-xl font-bold text-mirai-text">
          {meeting.committeeName}（{formatJapaneseDate(meeting.meetingDate)}）
        </h1>
        <p className="text-xs text-mirai-text-secondary">
          会議録の原文は表示せず、主なやり取りをわかりやすい表現で要約しています。正確な発言は公式会議録をご確認ください。
        </p>
      </div>

      {viewStyle === "chat" ? (
        /* パターン1: チャット形式 */
        <div className="flex flex-col gap-6">
          {SAMPLE_COMMITTEE_EXCHANGES.map((section) => (
            <section
              key={section.topicTitle}
              className="rounded-2xl border border-mirai-border bg-white p-5 sm:p-6 flex flex-col gap-5"
            >
              <p className="text-center text-xs font-medium text-mirai-text-secondary bg-mirai-surface-muted rounded-full px-3.5 py-1 mx-auto">
                {section.topicTitle}
              </p>

              <div className="flex flex-col gap-4">
                {section.messages.map((msg) =>
                  msg.side === "member" ? (
                    <div
                      key={msg.id}
                      className="flex items-end justify-end gap-2"
                    >
                      <div className="max-w-[78%] flex flex-col items-end">
                        <span className="mb-1 text-xs text-mirai-text-secondary">
                          {msg.speaker}
                        </span>
                        <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-4 py-3">
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                      </div>
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <User className="size-4" />
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-end gap-2">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mirai-surface-muted border border-mirai-border">
                        <MessageCircle className="size-4 text-mirai-text-secondary" />
                      </div>
                      <div className="max-w-[78%]">
                        <span className="mb-1 block text-xs text-mirai-text-secondary">
                          {msg.speaker}（{msg.role}）
                        </span>
                        <div className="rounded-2xl rounded-bl-sm bg-mirai-surface border border-mirai-border px-4 py-3">
                          <p className="text-sm leading-relaxed text-mirai-text">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        /* パターン2: タイムライン（発言録要約）形式 */
        <div className="flex flex-col gap-6">
          {SAMPLE_COMMITTEE_EXCHANGES.map((section, sIdx) => (
            <section
              key={section.topicTitle}
              className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-4"
            >
              <div className="flex items-center gap-2 border-b border-archive-divider pb-2.5">
                <span className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-xs font-bold text-archive-accent-deep">
                  議題 {sIdx + 1}
                </span>
                <h2 className="font-rounded text-base font-bold text-mirai-text">
                  {section.topicTitle}
                </h2>
              </div>

              <ol className="relative border-l-2 border-archive-divider ml-2.5 pl-5 flex flex-col gap-4">
                {section.messages.map((msg) => (
                  <li key={msg.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[27px] top-1.5 size-3 rounded-full border-2 border-white",
                        msg.side === "member"
                          ? "bg-primary"
                          : "bg-archive-accent"
                      )}
                    />
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-bold",
                          msg.side === "member"
                            ? "bg-archive-pill-bg text-archive-pill-text"
                            : "bg-mirai-surface-grouped text-mirai-text-secondary"
                        )}
                      >
                        {msg.side === "member" ? "委員の質問" : "執行部の答弁"}
                      </span>
                      <span className="text-xs font-bold text-mirai-text">
                        {msg.speaker}
                      </span>
                    </div>
                    <p className="text-sm text-mirai-text leading-relaxed">
                      {msg.text}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link href={detailHref}>
            <ArrowLeft className="size-3.5" />
            委員会詳細に戻る
          </Link>
        </Button>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
          {municipality.councilName} 公式会議録（原文）を見る
          <ExternalLink className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function PressConferenceDetailPreview({
  homeLayout,
  municipality,
  features,
  viewStyle,
  setViewStyle,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  viewStyle: DesignCatalogChoices["pressDetailStyle"];
  setViewStyle: (next: DesignCatalogChoices["pressDetailStyle"]) => void;
}) {
  const [openQaIndex, setOpenQaIndex] = useState<number | null>(0);

  if (!features.pressConferences) {
    return (
      <DisabledFeatureNotice
        featureLabel="首長記者会見"
        homeLayout={homeLayout}
      />
    );
  }

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-2xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6";

  const sampleQa = [
    {
      q: "子育て世帯向けの支援拡充はいつ頃から申請できるようになりますか？",
      a: "補正予算の成立後、準備が整い次第オンライン申請から先行して受付を開始する予定です。",
    },
    {
      q: "地域公共交通の実証運行では、どのエリアを優先的に検証しますか？",
      a: "高齢化率が高く既存の路線バスから距離がある地区を中心に、住民アンケートを踏まえて選定します。",
    },
  ];

  const topBar = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link
        href="/press-conferences"
        className="inline-flex items-center gap-1 text-sm text-mirai-text-muted hover:text-mirai-text"
      >
        <ArrowLeft className="size-3.5" />
        {municipality.executiveTitle}記者会見の一覧へ戻る
      </Link>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={viewStyle === "standard" ? "default" : "outline"}
          onClick={() => setViewStyle("standard")}
        >
          標準レイアウト
        </Button>
        <Button
          type="button"
          size="sm"
          variant={viewStyle === "simple" ? "default" : "outline"}
          onClick={() => setViewStyle("simple")}
        >
          シンプルカード型
        </Button>
      </div>
    </div>
  );

  if (viewStyle === "simple") {
    return (
      <div className={containerClass}>
        {topBar}

        <div className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-archive-accent">
            <Megaphone className="size-4" />
            <span>{municipality.executiveTitle}定例記者会見</span>
          </div>
          <h1 className="font-rounded text-xl sm:text-2xl font-bold text-mirai-text">
            {formatJapaneseDatePlain(SAMPLE_LATEST_CONFERENCE.heldAt)} 定例記者会見
          </h1>
          <p className="text-xs sm:text-sm text-mirai-text-secondary">
            {municipality.executiveTitle}
            からの発表項目と、記者との主な質疑応答の要点をまとめています。
          </p>
        </div>

        <section className="rounded-2xl bg-white border border-mirai-border p-5 flex flex-col gap-3">
          <h2 className="font-rounded text-lg font-bold text-mirai-text">
            発表項目（{SAMPLE_LATEST_CONFERENCE.topics.length}件）
          </h2>
          <ul className="divide-y divide-archive-divider">
            {SAMPLE_LATEST_CONFERENCE.topics.map((topic, idx) => (
              <li
                key={topic.id}
                className="py-3 first:pt-1 last:pb-0 flex flex-col gap-1"
              >
                <span className="text-xs font-bold text-archive-accent">
                  項目 {idx + 1}
                </span>
                <p className="font-rounded text-sm sm:text-base font-bold text-mirai-text">
                  {topic.title}
                </p>
                <p className="text-xs sm:text-sm text-mirai-text-secondary leading-relaxed">
                  実施の背景・対象範囲・今後のスケジュールについて説明がありました。
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-white border border-mirai-border p-5 flex flex-col gap-3">
          <h2 className="font-rounded text-lg font-bold text-mirai-text">
            記者との主な質疑応答
          </h2>
          <div className="flex flex-col gap-3">
            {sampleQa.map((item) => (
              <div
                key={item.q}
                className="rounded-xl bg-mirai-surface p-4 flex flex-col gap-2"
              >
                <p className="text-xs sm:text-sm font-bold text-mirai-text">
                  Q. {item.q}
                </p>
                <p className="text-xs sm:text-sm text-mirai-text-secondary leading-relaxed">
                  A. {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      {topBar}

      {/* PressConferenceDetail 相当 グラデーションヘッダー */}
      <div className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-accent bg-white/70 rounded-full px-3 py-1 w-fit">
          📅 {formatJapaneseDatePlain(SAMPLE_LATEST_CONFERENCE.heldAt)}
        </span>
        <h1 className="text-lg sm:text-xl font-bold text-mirai-text leading-snug">
          {formatJapaneseDatePlain(SAMPLE_LATEST_CONFERENCE.heldAt)}{" "}
          {municipality.executiveTitle}定例記者会見
        </h1>
        <p className="text-sm text-mirai-text-secondary leading-relaxed">
          {municipality.executiveTitle}
          が記者の皆さんと直接やりとりした内容を、わかりやすくお届けします。
        </p>
        <span className="inline-flex items-center gap-2 text-sm font-medium text-white bg-primary-accent rounded-full px-4 py-2 w-fit">
          <PlayCircle className="size-4" />
          動画で見る
          <ExternalLink className="size-3 opacity-70" />
        </span>
      </div>

      {/* 📣 発表項目 */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">📣</span>
          <h2 className="text-base font-bold text-mirai-text">
            {municipality.cityName}からの発表
          </h2>
          <span className="text-xs text-mirai-text-muted bg-mirai-surface-muted rounded-full px-2 py-0.5">
            {SAMPLE_LATEST_CONFERENCE.topics.length}件
          </span>
        </div>
        <div className="flex flex-col gap-3">
          {SAMPLE_LATEST_CONFERENCE.topics.map((topic, idx) => (
            <div
              key={topic.id}
              className="rounded-2xl border-l-4 border-primary bg-white shadow-sm px-5 py-4 flex flex-col gap-1.5"
            >
              <div className="flex items-start gap-2.5">
                <span className="shrink-0 mt-0.5 size-6 rounded-full bg-mirai-gradient-start text-primary-accent text-xs font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <p className="font-bold text-sm sm:text-base text-mirai-text leading-snug">
                  {topic.title}
                </p>
              </div>
              <p className="pl-8 text-xs sm:text-sm text-mirai-text-secondary leading-relaxed">
                実施の背景・対象範囲・今後のスケジュールについて説明がありました。
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 🎙️ 記者との質疑応答（開閉式アコーディオン） */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Mic className="size-5 text-primary-accent" />
          <h2 className="text-base font-bold text-mirai-text">
            記者との質疑応答
          </h2>
          <span className="text-xs text-mirai-text-muted bg-mirai-surface-muted rounded-full px-2 py-0.5">
            {sampleQa.length}件
          </span>
        </div>
        <p className="text-xs text-mirai-text-muted -mt-2">
          タップすると詳しいやりとりが読めます
        </p>
        <div className="flex flex-col gap-2">
          {sampleQa.map((item, idx) => {
            const isOpen = openQaIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-mirai-border bg-white overflow-hidden"
              >
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full h-auto justify-between gap-3 px-4 py-3.5 text-left whitespace-normal font-bold text-sm text-mirai-text hover:bg-archive-surface-tint"
                  onClick={() => setOpenQaIndex(isOpen ? null : idx)}
                >
                  <span>Q. {item.q}</span>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-mirai-text-muted transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                </Button>
                {isOpen && (
                  <div className="border-t border-archive-divider bg-mirai-surface px-4 py-3.5 text-sm text-mirai-text-secondary leading-relaxed">
                    <span className="font-bold text-primary-accent mr-1.5">
                      {municipality.executiveTitle}:
                    </span>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function SubpagePreviewRouter({
  page,
  homeLayout,
  municipality,
  features,
  hasDistricts,
  onChangeHasDistricts,
  enableReportRss,
  onChangeEnableReportRss,
  designChoices,
  onChangeDesignChoice,
  selectedId,
  initialSearchQuery,
}: SubpageProps) {
  switch (page) {
    case "bills":
      return (
        <BillsListPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
        />
      );
    case "bill-detail":
      return (
        <BillDetailPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          selectedId={selectedId}
          detailStyle={designChoices.billDetailStyle}
          setDetailStyle={(v) => onChangeDesignChoice("billDetailStyle", v)}
        />
      );
    case "questions":
      return (
        <QuestionsListPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
        />
      );
    case "question-detail":
      return (
        <QuestionDetailPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          selectedId={selectedId}
          viewStyle={designChoices.questionDetailStyle}
          setViewStyle={(v) => onChangeDesignChoice("questionDetailStyle", v)}
        />
      );
    case "committees":
      return (
        <CommitteesListPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          viewStyle={designChoices.committeesListStyle}
          setViewStyle={(v) => onChangeDesignChoice("committeesListStyle", v)}
        />
      );
    case "committee-detail":
      return (
        <CommitteeDetailPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          selectedId={selectedId}
          viewStyle={designChoices.committeeDetailStyle}
          setViewStyle={(v) => onChangeDesignChoice("committeeDetailStyle", v)}
        />
      );
    case "committee-transcript":
      return (
        <CommitteeTranscriptPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          selectedId={selectedId}
        />
      );
    case "press-conferences":
      return (
        <PressConferencesListPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
        />
      );
    case "press-conference-detail":
      return (
        <PressConferenceDetailPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          viewStyle={designChoices.pressDetailStyle}
          setViewStyle={(v) => onChangeDesignChoice("pressDetailStyle", v)}
        />
      );
    case "members":
      return (
        <MembersListPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          hasDistricts={hasDistricts}
          onChangeHasDistricts={onChangeHasDistricts}
        />
      );
    case "member-detail":
      return (
        <MemberDetailPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          selectedId={selectedId}
          showReportRss={enableReportRss}
          onChangeShowReportRss={onChangeEnableReportRss}
        />
      );
    case "search":
      return (
        <SearchPreview
          key={initialSearchQuery ?? ""}
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
          initialQuery={initialSearchQuery}
        />
      );
  }
}
