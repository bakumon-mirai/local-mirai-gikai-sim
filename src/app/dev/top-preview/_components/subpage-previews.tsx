import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  Megaphone,
  MessageSquareText,
  Search,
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
import type { FeatureState, HomeLayoutOption } from "../_utils/url-state";

type SubpageProps = {
  page: Exclude<PreviewPageKey, "home">;
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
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

function BillDetailPreview({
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
  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <nav className="flex items-center gap-1.5 text-xs text-mirai-text-secondary">
        <Link href="/" className="hover:text-archive-accent">
          ホーム
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/bills" className="hover:text-archive-accent">
          議案一覧
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-mirai-text font-medium truncate">
          {bill.title}
        </span>
      </nav>

      {/* ヘッダーカード */}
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

        {/* 審議ステップ */}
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

      {/* わかりやすい解説 */}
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

      {/* 会派別賛否（showFactionStances でリアルタイム切替） */}
      <div className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-rounded text-lg font-bold text-mirai-text">
            {features.showFactionStances ? "会派別の賛否" : "議決結果"}
          </h2>
          <span className="text-xs text-mirai-text-muted">
            {municipality.councilName} 公式議決結果より
          </span>
        </div>

        {features.showFactionStances ? (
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
        ) : (
          <div className="rounded-xl bg-mirai-surface p-4 flex items-center justify-between gap-3">
            <span className="text-sm text-mirai-text">
              本会議採決結果（会派別賛否は非表示設定）
            </span>
            <span className="rounded-full bg-archive-pill-bg px-3 py-1 text-xs font-bold text-archive-pill-text">
              {bill.statusLabel}
            </span>
          </div>
        )}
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
          id: `${q.id}-${topic.title}`,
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
                  <li key={item.id} className="py-3 first:pt-1 last:pb-0 flex flex-col gap-1.5">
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
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {SAMPLE_QUESTIONS.map((q) => (
            <div
              key={q.id}
              className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-2.5"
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
                <span className="inline-flex items-center gap-1 text-xs text-archive-accent">
                  公式会議録で発言を確認
                  <ExternalLink className="size-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CommitteesListPreview({
  homeLayout,
  municipality,
  features,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
}) {
  const [selectedCommittee, setSelectedCommittee] = useState<string>("すべて");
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
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <SubpageHeader
        title="委員会の話し合い"
        description={`${municipality.councilName}の各常任委員会・特別委員会で話し合われた議題の要約です。`}
        breadcrumbLabel="委員会"
      />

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

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((meeting) => (
          <div
            key={meeting.id}
            className="rounded-[22px] border border-mirai-border bg-white p-5 flex flex-col gap-2.5"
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
            <div className="mt-auto pt-2 flex flex-wrap gap-1.5">
              {meeting.topics.map((t) => (
                <span
                  key={t.title}
                  className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-[11px] text-archive-accent-deep"
                >
                  {t.title}
                </span>
              ))}
            </div>
          </div>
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
      <div className="rounded-[24px] bg-white border border-mirai-border p-6 flex flex-col gap-3">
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
      </div>

      {/* 過去の会見一覧 */}
      <div className="rounded-2xl bg-white border border-mirai-border divide-y divide-mirai-border">
        {SAMPLE_PRESS_CONFERENCES.map((pc) => (
          <div
            key={pc.id}
            className="p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <Calendar className="size-4 text-mirai-text-muted shrink-0" />
              <span className="font-bold text-sm text-mirai-text">
                {formatJapaneseDatePlain(pc.heldAt)} 定例記者会見
              </span>
            </div>
            <ChevronRight className="size-4 text-mirai-text-muted shrink-0" />
          </div>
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

export function SubpagePreviewRouter({
  page,
  homeLayout,
  municipality,
  features,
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
    case "committees":
      return (
        <CommitteesListPreview
          homeLayout={homeLayout}
          municipality={municipality}
          features={features}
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
