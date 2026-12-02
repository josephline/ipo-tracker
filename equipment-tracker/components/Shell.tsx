import Link from "next/link";

const PATHS: Record<string, React.ReactNode> = {
  dash: <><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></>,
  equip: <><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  fault: <path d="M14 6a4 4 0 0 0 4 4l-9 9a2 2 0 0 1-3-3l9-9" />,
  history: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

const NAV = [
  { key: "dash", href: "/", label: "대시보드" },
  { key: "equip", href: "/equipment", label: "장비" },
  { key: "fault", href: "/faults", label: "고장·정비" },
  { key: "history", href: "/history", label: "이력" },
];

function Icon({ name }: { name: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export function Shell({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <nav aria-label="주 메뉴" className="hidden w-16 shrink-0 flex-col items-center gap-2 bg-navy py-4 text-[#B7C4E0] md:flex">
        <Link href="/" className="mb-3 flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand font-black text-white" aria-label="홈">승</Link>
        {NAV.map((n) => (
          <Link key={n.key} href={n.href} aria-label={n.label} title={n.label}
            className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${n.key === active ? "bg-navy-700 text-white" : "hover:bg-navy-600"}`}>
            <Icon name={n.key} />
          </Link>
        ))}
      </nav>
      <main className="min-w-0 flex-1 p-4 pb-24 md:p-6 md:pb-6">{children}</main>
      <nav aria-label="하단 메뉴" className="fixed inset-x-0 bottom-0 z-10 flex h-16 items-center justify-around border-t border-line bg-white md:hidden">
        {NAV.map((n) => (
          <Link key={n.key} href={n.href} className={`flex min-w-16 flex-col items-center gap-0.5 text-[11px] ${n.key === active ? "font-bold text-brand" : "text-ink-muted"}`}>
            <Icon name={n.key} />{n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
