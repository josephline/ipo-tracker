const ICONS: Record<string, React.ReactNode> = {
  dash: <><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></>,
  equip: <><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  check: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="m8 12 3 3 5-6" /></>,
  fault: <path d="M14 6a4 4 0 0 0 4 4l-9 9a2 2 0 0 1-3-3l9-9" />,
  history: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

const ITEMS = [
  { key: "dash", label: "대시보드" },
  { key: "equip", label: "장비" },
  { key: "check", label: "점검" },
  { key: "fault", label: "고장·정비" },
  { key: "history", label: "정비 이력" },
];

export function Rail({ active = "dash" }: { active?: string }) {
  return (
    <nav aria-label="주 메뉴" className="hidden w-16 shrink-0 flex-col items-center gap-2 bg-navy py-4 text-[#B7C4E0] md:flex">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand font-black text-white">승</div>
      {ITEMS.map((it) => (
        <a
          key={it.key}
          href="#"
          aria-label={it.label}
          title={it.label}
          className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${it.key === active ? "bg-navy-700 text-white" : "hover:bg-navy-600"}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONS[it.key]}
          </svg>
        </a>
      ))}
    </nav>
  );
}
