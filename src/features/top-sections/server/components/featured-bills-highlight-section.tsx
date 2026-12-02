import Link from "next/link";
import { cn } from "@/lib/utils";

export type FeaturedBillHighlightItem = {
  id: string;
  tagLabel: string;
  title: string;
  summary: string;
  statusLabel?: string;
  factionNote?: string;
};

type Props = {
  bills: FeaturedBillHighlightItem[];
  showFactionStances: boolean;
  className?: string;
};

/**
 * トップページ用の「注目の議案」コンパクトカードセクション。
 * 議事録中心（ArchiveHomeView）・議案中心の双方で共通利用する。
 */
export function FeaturedBillsHighlightSection({
  bills,
  showFactionStances,
  className = "mx-4 mt-10 rounded-[28px] bg-white p-5 pc:mx-16 pc:mt-12 pc:rounded-[32px] pc:p-9",
}: Props) {
  if (bills.length === 0) return null;

  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h2 className="font-rounded text-lg font-bold text-mirai-text pc:text-xl">
            注目の議案
          </h2>
          <p className="text-xs text-mirai-text-secondary">
            議会に上程された注目議案
          </p>
        </div>
        <span className="rounded-full bg-mirai-surface-grouped px-2.5 py-1 text-xs text-mirai-text-secondary">
          会派別賛否: {showFactionStances ? "表示する" : "非表示（可否のみ）"}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {bills.map((bill) => (
          <Link
            key={bill.id}
            href={`/bills/${bill.id}`}
            className="rounded-xl border border-mirai-border bg-white p-4 flex flex-col gap-1.5 hover:bg-archive-surface-tint transition-colors"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-primary-accent font-medium">
                {bill.tagLabel}
              </span>
              {bill.statusLabel && (
                <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 text-[11px] font-medium text-archive-pill-text">
                  {bill.statusLabel}
                </span>
              )}
              {showFactionStances && bill.factionNote && (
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
    </section>
  );
}
