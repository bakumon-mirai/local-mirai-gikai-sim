import type { AnchorHTMLAttributes, ReactNode } from "react";
import { usePreviewRouter } from "./preview-router";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children?: ReactNode;
};

/**
 * 静的シミュレーター用の next/link シム。
 * プレビュー内のリンククリックを仮想ルーターへ渡し、GitHub Pages 上でも 404 なしで遷移できる。
 */
export default function Link({
  href,
  onClick,
  children,
  ...rest
}: LinkProps) {
  const { navigate } = usePreviewRouter();

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
