import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      opacity: {
        8: "0.08",
        12: "0.12",
        15: "0.15",
      },
      colors: {
        ink: {
          DEFAULT: "#0a0a0a",
          soft: "#1a1a1a",
          muted: "#525252",
          subtle: "#737373",
        },
        cream: {
          50: "#fdfcfa",
          100: "#f8f6f1",
          200: "#efece4",
        },
        accent: {
          DEFAULT: "#2f6f4e",
          soft: "#e8f1ec",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(10,10,10,0.04), 0 8px 24px -12px rgba(10,10,10,0.10), 0 24px 48px -28px rgba(10,10,10,0.18)",
        soft: "0 1px 2px rgba(10,10,10,0.04)",
        glow: "0 30px 80px -40px rgba(47,111,78,0.35)",
      },
      borderRadius: {
        xl: "0.875rem",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
