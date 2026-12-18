import type { ReactNode } from "react";

type DashboardPageHeaderProps = {
  workspace?: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

const DashboardPageHeader = ({ workspace, title, description, actions }: DashboardPageHeaderProps) => (
  <header className="mb-6 flex flex-col justify-between gap-4 sm:mb-7 sm:flex-row sm:items-end">
    <div className="min-w-0">
      {workspace && <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-pixora-gold">{workspace}</p>}
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-400">{description}</p>
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
  </header>
);

export default DashboardPageHeader;
