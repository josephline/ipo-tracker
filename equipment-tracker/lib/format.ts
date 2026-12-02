const opt = { timeZone: "Asia/Seoul" } as const;
const md = new Intl.DateTimeFormat("ko-KR", { ...opt, month: "2-digit", day: "2-digit" });
const mdhm = new Intl.DateTimeFormat("ko-KR", { ...opt, month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
const clean = (s: string) => s.replace(/\.\s*/g, ".").replace(/\.$/, "").replace(/\s+/g, " ").trim();

export const fmtDate = (d: Date) => clean(md.format(d));
export const fmtDateTime = (d: Date) => clean(mdhm.format(d));
