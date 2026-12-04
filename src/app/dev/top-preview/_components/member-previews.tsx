import {
  ArrowLeft,
  Building2,
  ChevronRight,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquareText,
  Rss,
  Search,
  User,
  Users,
  Vote,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatJapaneseDate } from "@/features/committee-minutes/shared/utils/format-japanese-date";
import { questionTypeLabel } from "@/features/general-questions/shared/utils/question-type-label";
import { cn } from "@/lib/utils";
import {
  type MunicipalityPreset,
  SAMPLE_COMMITTEES,
  SAMPLE_FEATURED_BILLS,
  SAMPLE_QUESTIONS,
} from "../_data/sample-top-data";
import type { FeatureState, HomeLayoutOption } from "../_utils/url-state";

export type SampleCouncilMember = {
  slug: string;
  name: string;
  kana: string;
  district: string;
  faction: string;
  committees: string[];
  termCount: number;
  themes: Array<{ label: string; count: number }>;
  questionIds: string[];
  committeeIds: string[];
  externalLinks: Array<{
    label: string;
    kind:
      | "official"
      | "website"
      | "x"
      | "instagram"
      | "tiktok"
      | "youtube"
      | "facebook"
      | "note";
  }>;
  memberStances: Array<{
    billId: string;
    billTitle: string;
    stance: "賛成" | "反対";
    factionStance: "賛成" | "反対";
  }>;
  reportFeeds: Array<{
    date: string;
    source: string;
    title: string;
  }>;
};

export const SAMPLE_COUNCIL_MEMBERS: SampleCouncilMember[] = [
  {
    slug: "yamada-taro",
    name: "山田 太郎",
    kana: "やまだ たろう",
    district: "中央区",
    faction: "みらい市民の会",
    committees: ["総務企画委員会", "予算特別委員会"],
    termCount: 2,
    themes: [
      { label: "子育て・教育", count: 5 },
      { label: "防災・安全", count: 3 },
      { label: "行財政・デジタル", count: 2 },
    ],
    questionIds: ["gq-1"],
    committeeIds: ["cm-1"],
    externalLinks: [
      { label: "議会公式プロフィール", kind: "official" },
      { label: "公式HP", kind: "website" },
      { label: "X", kind: "x" },
      { label: "Instagram", kind: "instagram" },
      { label: "YouTube", kind: "youtube" },
      { label: "note", kind: "note" },
    ],
    memberStances: [
      {
        billId: SAMPLE_FEATURED_BILLS[0]?.id ?? "featured-1",
        billTitle:
          SAMPLE_FEATURED_BILLS[0]?.title ?? "子育て世帯向け給食費支援の拡充",
        stance: "賛成",
        factionStance: "賛成",
      },
      {
        billId: SAMPLE_FEATURED_BILLS[1]?.id ?? "featured-2",
        billTitle:
          SAMPLE_FEATURED_BILLS[1]?.title ?? "地域公共交通の実証運行予算",
        stance: "賛成",
        factionStance: "賛成",
      },
    ],
    reportFeeds: [
      {
        date: "2026-09-05",
        source: "議会報告（note）",
        title: "9月定例会の一般質問で通学路の安全対策を取り上げました",
      },
      {
        date: "2026-08-20",
        source: "公式HP 議会報告",
        title: "総務企画委員会の審議メモ（オンライン申請の窓口サポート）",
      },
    ],
  },
  {
    slug: "sato-hanako",
    name: "佐藤 花子",
    kana: "さとう はなこ",
    district: "東区",
    faction: "みらい市民の会",
    committees: ["文教厚生委員会"],
    termCount: 3,
    themes: [
      { label: "医療・福祉", count: 6 },
      { label: "子育て・教育", count: 4 },
    ],
    questionIds: ["gq-2"],
    committeeIds: ["cm-2"],
    externalLinks: [
      { label: "議会公式プロフィール", kind: "official" },
      { label: "公式HP", kind: "website" },
      { label: "Instagram", kind: "instagram" },
      { label: "TikTok", kind: "tiktok" },
      { label: "YouTube", kind: "youtube" },
    ],
    memberStances: [
      {
        billId: SAMPLE_FEATURED_BILLS[0]?.id ?? "featured-1",
        billTitle:
          SAMPLE_FEATURED_BILLS[0]?.title ?? "子育て世帯向け給食費支援の拡充",
        stance: "賛成",
        factionStance: "賛成",
      },
      {
        billId: SAMPLE_FEATURED_BILLS[1]?.id ?? "featured-2",
        billTitle:
          SAMPLE_FEATURED_BILLS[1]?.title ?? "地域公共交通の実証運行予算",
        stance: "賛成",
        factionStance: "賛成",
      },
    ],
    reportFeeds: [
      {
        date: "2026-08-15",
        source: "YouTube（議会報告）",
        title: "【5分で解説】学校体育館の空調設備スケジュールについて",
      },
    ],
  },
  {
    slug: "suzuki-ichiro",
    name: "鈴木 一郎",
    kana: "すずき いちろう",
    district: "西区",
    faction: "改革ネットワーク",
    committees: ["総務企画委員会"],
    termCount: 4,
    themes: [
      { label: "行財政・デジタル", count: 5 },
      { label: "公共交通・まちづくり", count: 3 },
    ],
    questionIds: ["gq-1"],
    committeeIds: ["cm-1"],
    externalLinks: [
      { label: "議会公式プロフィール", kind: "official" },
      { label: "X", kind: "x" },
      { label: "Facebook", kind: "facebook" },
    ],
    memberStances: [
      {
        billId: SAMPLE_FEATURED_BILLS[0]?.id ?? "featured-1",
        billTitle:
          SAMPLE_FEATURED_BILLS[0]?.title ?? "子育て世帯向け給食費支援の拡充",
        stance: "賛成",
        factionStance: "賛成",
      },
      {
        billId: SAMPLE_FEATURED_BILLS[1]?.id ?? "featured-2",
        billTitle:
          SAMPLE_FEATURED_BILLS[1]?.title ?? "地域公共交通の実証運行予算",
        stance: "賛成",
        factionStance: "賛成",
      },
    ],
    reportFeeds: [],
  },
  {
    slug: "watanabe-makoto",
    name: "渡辺 誠",
    kana: "わたなべ まこと",
    district: "南区",
    faction: "自治フォーラム",
    committees: ["建設環境委員会", "予算特別委員会"],
    termCount: 2,
    themes: [
      { label: "公共交通・まちづくり", count: 4 },
      { label: "防災・安全", count: 4 },
    ],
    questionIds: ["gq-2"],
    committeeIds: ["cm-1"],
    externalLinks: [
      { label: "議会公式プロフィール", kind: "official" },
      { label: "公式ホームページ", kind: "website" },
    ],
    memberStances: [
      {
        billId: SAMPLE_FEATURED_BILLS[0]?.id ?? "featured-1",
        billTitle:
          SAMPLE_FEATURED_BILLS[0]?.title ?? "子育て世帯向け給食費支援の拡充",
        stance: "反対",
        factionStance: "反対",
      },
      {
        billId: SAMPLE_FEATURED_BILLS[1]?.id ?? "featured-2",
        billTitle:
          SAMPLE_FEATURED_BILLS[1]?.title ?? "地域公共交通の実証運行予算",
        stance: "賛成",
        factionStance: "賛成",
      },
    ],
    reportFeeds: [
      {
        date: "2026-09-01",
        source: "公式HP 議会報告",
        title: "補正予算案に対する反対討論の要旨と今後の提案",
      },
    ],
  },
  {
    slug: "takahashi-misaki",
    name: "高橋 美咲",
    kana: "たかはし みさき",
    district: "中央区",
    faction: "くらしと未来クラブ",
    committees: ["文教厚生委員会"],
    termCount: 1,
    themes: [
      { label: "子育て・教育", count: 4 },
      { label: "医療・福祉", count: 2 },
    ],
    questionIds: ["gq-1"],
    committeeIds: ["cm-2"],
    externalLinks: [
      { label: "議会公式プロフィール", kind: "official" },
      { label: "note", kind: "note" },
      { label: "X", kind: "x" },
    ],
    memberStances: [
      {
        billId: SAMPLE_FEATURED_BILLS[0]?.id ?? "featured-1",
        billTitle:
          SAMPLE_FEATURED_BILLS[0]?.title ?? "子育て世帯向け給食費支援の拡充",
        stance: "賛成",
        factionStance: "賛成",
      },
      {
        billId: SAMPLE_FEATURED_BILLS[1]?.id ?? "featured-2",
        billTitle:
          SAMPLE_FEATURED_BILLS[1]?.title ?? "地域公共交通の実証運行予算",
        stance: "賛成",
        factionStance: "賛成",
      },
    ],
    reportFeeds: [],
  },
  {
    slug: "ito-naomi",
    name: "伊藤 直美",
    kana: "いとう なおみ",
    district: "東区",
    faction: "無所属",
    committees: ["建設環境委員会"],
    termCount: 1,
    themes: [
      { label: "防災・安全", count: 3 },
      { label: "公共交通・まちづくり", count: 2 },
    ],
    questionIds: ["gq-2"],
    committeeIds: ["cm-1"],
    externalLinks: [{ label: "議会公式プロフィール", kind: "official" }],
    memberStances: [
      {
        billId: SAMPLE_FEATURED_BILLS[0]?.id ?? "featured-1",
        billTitle:
          SAMPLE_FEATURED_BILLS[0]?.title ?? "子育て世帯向け給食費支援の拡充",
        stance: "賛成",
        factionStance: "賛成",
      },
      {
        billId: SAMPLE_FEATURED_BILLS[1]?.id ?? "featured-2",
        billTitle:
          SAMPLE_FEATURED_BILLS[1]?.title ?? "地域公共交通の実証運行予算",
        stance: "賛成",
        factionStance: "賛成",
      },
    ],
    reportFeeds: [],
  },
];

export function MembersListPreview({
  homeLayout,
  municipality,
  features,
  hasDistricts,
  onChangeHasDistricts,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  hasDistricts: boolean;
  onChangeHasDistricts: (value: boolean) => void;
}) {
  const [selectedDistrict, setSelectedDistrict] = useState("すべて");
  const [selectedFaction, setSelectedFaction] = useState("すべて");
  const [keyword, setKeyword] = useState("");

  const districts = useMemo(
    () => [
      "すべて",
      ...Array.from(new Set(SAMPLE_COUNCIL_MEMBERS.map((m) => m.district))),
    ],
    []
  );
  const factions = useMemo(
    () => [
      "すべて",
      ...Array.from(new Set(SAMPLE_COUNCIL_MEMBERS.map((m) => m.faction))),
    ],
    []
  );

  if (!features.members) {
    const disabledClass =
      homeLayout === "archive"
        ? "mx-4 pc:mx-16 py-8"
        : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8";
    return (
      <div className={disabledClass}>
        <div className="rounded-2xl border border-mirai-border bg-white p-6 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-bold text-mirai-text">
            「議員一覧・各議員」パーツは現在 OFF になっています
          </p>
          <p className="text-xs text-mirai-text-secondary max-w-md">
            本番サイトではこの機能はナビゲーションから非表示になります。上のコントロールパネルで
            ON にするとプレビューを確認できます。
          </p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">トップへ戻る</Link>
          </Button>
        </div>
      </div>
    );
  }

  const filtered = SAMPLE_COUNCIL_MEMBERS.filter((m) => {
    if (hasDistricts && selectedDistrict !== "すべて" && m.district !== selectedDistrict) {
      return false;
    }
    if (selectedFaction !== "すべて" && m.faction !== selectedFaction) {
      return false;
    }
    const q = keyword.trim();
    if (!q) return true;
    return (
      m.name.includes(q) ||
      m.kana.includes(q) ||
      m.faction.includes(q) ||
      m.committees.some((c) => c.includes(q)) ||
      m.themes.some((t) => t.label.includes(q))
    );
  });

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
          <span className="text-mirai-text font-medium">議員一覧</span>
        </nav>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={hasDistricts ? "default" : "outline"}
            onClick={() => onChangeHasDistricts(true)}
          >
            選挙区あり（政令市等）
          </Button>
          <Button
            type="button"
            size="sm"
            variant={!hasDistricts ? "default" : "outline"}
            onClick={() => {
              onChangeHasDistricts(false);
              setSelectedDistrict("すべて");
            }}
          >
            選挙区なし（全市一括）
          </Button>
        </div>
      </div>

      {/* グラデーションヘッダー */}
      <header className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-accent bg-white/75 rounded-full px-3 py-1 w-fit">
          <Users className="size-3.5" />
          議員名簿・活動まとめ
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-mirai-text leading-snug">
          {municipality.councilName}の議員をさがす
        </h1>
        <p className="text-sm text-mirai-text-secondary leading-relaxed">
          {hasDistricts
            ? "お住まいの区（選挙区）や会派・関心テーマから議員を探し、議会での一般質問や委員会での発言をまとめて確認できます。"
            : "会派や委員会・関心テーマから議員を探し、議会での一般質問や委員会での発言をまとめて確認できます。"}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-mirai-text shadow-2xs">
            <Globe className="size-3.5 text-primary-accent" />
            {municipality.councilName}議員の公開 X リストを見る
            <ExternalLink className="size-3 text-mirai-text-muted" />
          </span>
          <span className="text-[11px] text-mirai-text-secondary">
            ※ 無料・API不要（閲覧には X アカウントが必要です）
          </span>
        </div>
      </header>

      {/* 絞り込みパネル */}
      <div className="rounded-2xl border border-mirai-border bg-white p-4 flex flex-col gap-3.5">
        <div className="flex items-center gap-2 rounded-full border border-mirai-border bg-mirai-surface px-4 py-2">
          <Search className="size-4 text-mirai-text-muted shrink-0" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="議員名・委員会・テーマで絞り込み（例：子育て、総務）"
            className="w-full bg-transparent text-sm text-mirai-text outline-none"
          />
        </div>

        {hasDistricts && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-mirai-text-secondary mr-1 inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              選挙区:
            </span>
            {districts.map((d) => (
              <Button
                key={d}
                type="button"
                size="sm"
                variant={selectedDistrict === d ? "default" : "outline"}
                onClick={() => setSelectedDistrict(d)}
              >
                {d}
              </Button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-mirai-text-secondary mr-1 inline-flex items-center gap-1">
            <Building2 className="size-3.5" />
            会派:
          </span>
          {factions.map((f) => (
            <Button
              key={f}
              type="button"
              size="sm"
              variant={selectedFaction === f ? "default" : "outline"}
              onClick={() => setSelectedFaction(f)}
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      {/* 議員カード一覧 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <Link
            key={m.slug}
            href={`/members/${m.slug}`}
            className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3 hover:border-primary/50 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mirai-gradient-start text-primary-accent">
                  <User className="size-5" />
                </div>
                <div>
                  <p className="font-rounded text-base font-bold text-mirai-text">
                    {m.name}
                  </p>
                  <p className="text-[11px] text-mirai-text-muted">{m.kana}</p>
                </div>
              </div>
              {hasDistricts && (
                <span className="rounded-full bg-archive-pill-bg px-2.5 py-0.5 text-[11px] font-bold text-archive-pill-text shrink-0">
                  {m.district}
                </span>
              )}
            </div>

            <div className="text-xs text-mirai-text-secondary flex flex-col gap-1">
              <span>会派: {m.faction}</span>
              <span>委員会: {m.committees.join("・")}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {m.themes.map((t) => (
                <span
                  key={t.label}
                  className="rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-[11px] text-archive-accent-deep"
                >
                  {t.label} ({t.count})
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-1 pt-1 border-t border-archive-divider">
              {m.externalLinks
                .filter((l) => l.kind !== "official")
                .map((l) => (
                  <span
                    key={l.label}
                    className="rounded-md bg-mirai-surface-grouped px-1.5 py-0.5 text-[10px] font-medium text-mirai-text-secondary"
                  >
                    {l.label}
                  </span>
                ))}
            </div>

            <span className="mt-auto pt-1 inline-flex items-center gap-1 text-xs font-medium text-primary-accent">
              議会での活動を見る
              <ChevronRight className="size-3.5" />
            </span>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-mirai-border bg-white p-6 text-center text-xs text-mirai-text-secondary">
          条件に一致する議員がいませんでした。絞り込み条件を変更してください。
        </div>
      )}
    </div>
  );
}

export function MemberDetailPreview({
  homeLayout,
  municipality,
  features,
  selectedId,
  showReportRss,
  onChangeShowReportRss,
}: {
  homeLayout: HomeLayoutOption;
  municipality: MunicipalityPreset;
  features: FeatureState;
  selectedId?: string;
  showReportRss: boolean;
  onChangeShowReportRss: (value: boolean) => void;
}) {
  const [stanceDisplay, setStanceDisplay] = useState<
    "faction-ref" | "individual" | "hidden"
  >(features.showFactionStances ? "faction-ref" : "hidden");

  const member =
    SAMPLE_COUNCIL_MEMBERS.find((m) => m.slug === selectedId) ??
    SAMPLE_COUNCIL_MEMBERS[0];

  const memberQuestions = SAMPLE_QUESTIONS.filter((q) =>
    member.questionIds.includes(q.id)
  );
  const memberCommittees = SAMPLE_COMMITTEES.filter((c) =>
    member.committeeIds.includes(c.id)
  );

  const containerClass =
    homeLayout === "archive"
      ? "mx-4 pc:mx-16 py-6 flex flex-col gap-6"
      : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6";

  return (
    <div className={containerClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/members"
          className="inline-flex items-center gap-1 text-sm text-mirai-text-muted hover:text-mirai-text"
        >
          <ArrowLeft className="size-3.5" />
          議員一覧へ戻る
        </Link>

        {/* 外部発信（議会報告RSS枠）のON/OFF比較トグル */}
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={!showReportRss ? "default" : "outline"}
            onClick={() => onChangeShowReportRss(false)}
          >
            外部リンクのみ（推奨）
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showReportRss ? "default" : "outline"}
            onClick={() => onChangeShowReportRss(true)}
          >
            議会報告RSS枠あり
          </Button>
        </div>
      </div>

      {/* プロフィールヘッダー */}
      <div className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-white text-primary-accent shadow-xs">
            <User className="size-8" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/80 px-3 py-0.5 text-xs font-bold text-primary-accent">
                {member.district}
              </span>
              <span className="rounded-full bg-white/70 px-3 py-0.5 text-xs font-medium text-mirai-text-secondary">
                {member.faction}
              </span>
              <span className="text-xs text-mirai-text-secondary">
                当選 {member.termCount}期
              </span>
            </div>
            <h1 className="font-rounded text-2xl font-bold text-mirai-text">
              {member.name}
              <span className="ml-2 text-xs font-normal text-mirai-text-secondary">
                （{member.kana}）
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-mirai-text-secondary">
              所属委員会: {member.committees.join(" / ")}
            </p>
          </div>
        </div>

        {/* 外部リンク集（中身は自動収集せず公式リンクのみ配置） */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/50">
          {member.externalLinks.map((link) => (
            <span
              key={link.label}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-mirai-text shadow-2xs"
            >
              <Globe className="size-3.5 text-primary-accent" />
              {link.label}
              <ExternalLink className="size-3 text-mirai-text-muted" />
            </span>
          ))}
        </div>
        <p className="text-[11px] text-mirai-text-secondary">
          ※ 連絡先は議会公式の会派控室をご案内しています。外部リンク先の内容は各議員が管理するものであり、当サイトは中立の立場から公式リンクのみ掲載しています。
        </p>
      </div>

      {/* よく取り上げているテーマ（一般質問・委員会発言から自動集計） */}
      <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-rounded text-base font-bold text-mirai-text">
            議会でよく取り上げているテーマ
          </h2>
          <span className="text-xs text-mirai-text-muted">
            一般質問・委員会発言の記録から自動集計
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {member.themes.map((t) => (
            <Link
              key={t.label}
              href={`/search?q=${encodeURIComponent(t.label.split("・")[0])}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-archive-surface-tint px-3.5 py-1.5 text-xs font-bold text-archive-accent-deep hover:opacity-80 transition-opacity"
            >
              <span>{t.label}</span>
              <span className="rounded-full bg-white px-1.5 py-0.5 text-[11px] text-primary-accent">
                {t.count}件
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 代表質問・一般質問の履歴 */}
      <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
            <MessageSquareText className="size-4 text-primary-accent" />
            本会議での質問履歴（{memberQuestions.length}件）
          </h2>
        </div>
        <ul className="divide-y divide-archive-divider">
          {memberQuestions.map((q) => (
            <li key={q.id} className="py-3 first:pt-1 last:pb-0">
              <Link
                href={`/questions/${q.id}`}
                className="flex flex-col gap-1.5 rounded-xl p-2 -mx-2 hover:bg-archive-surface-tint transition-colors"
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 font-medium text-archive-pill-text">
                    {questionTypeLabel(q.question_type)}
                  </span>
                  <span className="text-mirai-text-secondary">
                    令和8年 6月定例会
                  </span>
                </div>
                <p className="font-rounded text-sm font-bold text-mirai-text">
                  {q.topics[0]?.title ?? q.summary}
                </p>
                {q.summary && (
                  <p className="text-xs text-mirai-text-secondary leading-relaxed">
                    {q.summary}
                  </p>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                  質問・答弁の詳細を読む
                  <ChevronRight className="size-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 委員会での活動 */}
      <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
        <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
          <Users className="size-4 text-primary-accent" />
          委員会での発言・参加会議（{memberCommittees.length}件）
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {memberCommittees.map((c) => (
            <Link
              key={c.id}
              href={`/committees/${c.committeeSlug}/${c.id}`}
              className="rounded-xl border border-mirai-border p-4 flex flex-col gap-1.5 hover:bg-archive-surface-tint transition-colors"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-mirai-text">
                  {c.committeeName}
                </span>
                <span className="text-mirai-text-secondary">
                  {formatJapaneseDate(c.meetingDate)}
                </span>
              </div>
              <p className="text-sm font-bold text-mirai-text">
                {c.topics[0]?.title ?? c.title}
              </p>
              <span className="mt-auto pt-1 inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                会議の詳細を見る
                <ChevronRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 主な議案への賛否（自治体ごとの粒度差を確認できる3切替） */}
      <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
            <Vote className="size-4 text-primary-accent" />
            主な議案への賛否
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={stanceDisplay === "faction-ref" ? "default" : "outline"}
              onClick={() => setStanceDisplay("faction-ref")}
            >
              会派賛否（参考）
            </Button>
            <Button
              type="button"
              size="sm"
              variant={stanceDisplay === "individual" ? "default" : "outline"}
              onClick={() => setStanceDisplay("individual")}
            >
              個人記名賛否
            </Button>
            <Button
              type="button"
              size="sm"
              variant={stanceDisplay === "hidden" ? "default" : "outline"}
              onClick={() => setStanceDisplay("hidden")}
            >
              非公開・非表示
            </Button>
          </div>
        </div>

        {stanceDisplay === "hidden" ? (
          <p className="text-xs text-mirai-text-secondary rounded-xl bg-mirai-surface p-3.5">
            {municipality.councilName}
            では議員別・会派別の賛否内訳が公開されていないため、この欄は非表示になります。
          </p>
        ) : (
          <>
            {stanceDisplay === "faction-ref" && (
              <p className="text-xs text-mirai-text-secondary rounded-xl bg-mirai-surface p-3">
                ※ 所属会派（{member.faction}
                ）の議決結果を表示しています。個人の採決行動と異なる場合があります。
              </p>
            )}
            <ul className="divide-y divide-archive-divider">
              {member.memberStances.map((s) => {
                const label =
                  stanceDisplay === "individual" ? s.stance : s.factionStance;
                return (
                  <li key={s.billId} className="py-3 first:pt-1 last:pb-0">
                    <Link
                      href={`/bills/${s.billId}`}
                      className="flex items-center justify-between gap-3 hover:text-archive-accent transition-colors"
                    >
                      <span className="text-sm font-medium text-mirai-text">
                        {s.billTitle}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-3 py-0.5 text-xs font-bold",
                          label === "賛成"
                            ? "bg-archive-pill-bg text-primary-accent"
                            : "bg-archive-coral-bg text-archive-coral-text"
                        )}
                      >
                        {label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {/* 任意オプション：議会報告RSS枠（ON/OFF比較用） */}
      {showReportRss && (
        <section className="rounded-2xl border border-dashed border-archive-accent/50 bg-white p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
              <Rss className="size-4 text-archive-accent" />
              議員の議会報告（外部RSS・任意オプション）
            </h2>
            <span className="rounded-full bg-mirai-surface-grouped px-2.5 py-0.5 text-[11px] text-mirai-text-secondary">
              YouTube / note / 公式ブログ / Bluesky の無料RSSのみ自動取得
            </span>
          </div>
          <p className="text-[11px] text-mirai-text-secondary">
            ※ X・Instagram・TikTok・Facebook は無料自動取得の対象外のため、上部の公式リンクボタンからご案内しています。見出しとリンクのみ掲載し、記事本文は保存しません。
          </p>
          {member.reportFeeds.length > 0 ? (
            <ul className="divide-y divide-archive-divider">
              {member.reportFeeds.map((feed) => (
                <li
                  key={feed.title}
                  className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 text-xs text-mirai-text-secondary">
                      <span>{formatJapaneseDate(feed.date)}</span>
                      <span className="rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-[11px]">
                        {feed.source}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-mirai-text">
                      {feed.title}
                    </span>
                  </div>
                  <ExternalLink className="size-4 shrink-0 text-mirai-text-muted" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-mirai-text-secondary">
              議会報告専用フィードは未登録です。上部の公式リンクからご確認ください。
            </p>
          )}
        </section>
      )}
    </div>
  );
}
