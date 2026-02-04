import type { ReactNode } from "react";

const baseClass = "text-2xl font-bold text-base-content text-left";

interface PageTitleProps {
  title: ReactNode;
  className?: string;
}

export function PageTitle({ title, className }: PageTitleProps) {
  return (
    <h1
      className={className ? `${baseClass} ${className}`.trim() : baseClass}
      data-page-title
    >
      {title}
    </h1>
  );
}
