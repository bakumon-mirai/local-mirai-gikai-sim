import type { AnchorHTMLAttributes, ReactNode } from "react";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children?: ReactNode;
};

/**
 * 静的シミュレーター用の next/link シム。
 * プレビュー内のリンククリックで 404 遷移しないようイベントを無効化する。
 */
export default function Link({
  href,
  onClick,
  children,
  ...rest
}: LinkProps) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
