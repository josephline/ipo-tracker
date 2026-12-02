import type { Config } from "tailwindcss";

// 시안 C(클린 네이비) 디자인 토큰
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#14284B", 700: "#244477", 600: "#2B4573" },
        brand: { DEFAULT: "#2457C5", soft: "#E4ECFB", ink: "#1A4396" },
        surface: "#F6F8FC",
        line: "#DCE3F0",
        ink: { DEFAULT: "#0F1B33", muted: "#55627A" },
        ok: { DEFAULT: "#1C6B30", soft: "#E1F3E4" },
        warn: { DEFAULT: "#7A4F00", soft: "#FFF0CC" },
        bad: { DEFAULT: "#9A1F18", soft: "#FDE7E5", strong: "#B3261E" },
      },
      fontFamily: {
        sans: ['"Noto Sans KR Variable"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
