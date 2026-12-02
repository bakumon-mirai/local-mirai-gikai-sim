import { formatDateWithDots } from "@/lib/utils/date";
import type { CouncilSession } from "../../shared/types";

type CurrentCouncilSessionProps = {
  session: CouncilSession | null;
};

export function CurrentCouncilSession({ session }: CurrentCouncilSessionProps) {
  return (
    <div className="w-full bg-mirai-surface-warm px-6 py-5">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-bold text-mirai-text leading-none">
            本日は
          </h2>
          <div
            className={`inline-flex items-center justify-center px-5 py-1.5 rounded-full shrink-0 ${
              session == null ? "bg-mirai-border" : "bg-mirai-gradient"
            }`}
          >
            <span className="text-sm font-bold leading-snug text-mirai-text">
              {session == null ? "閉会中" : "開会中"}
            </span>
          </div>
        </div>
        {session != null && (
          <div className="text-sm leading-snug text-mirai-text shrink-0">
            <div className="font-medium">{session.name}</div>
            <div className="text-xs text-mirai-text-secondary">
              {formatDateWithDots(session.start_date)}〜
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
