import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F9F8F5",
        foreground: "#1C1917",
        ink: {
          DEFAULT: "#1C1917",
          body: "#57534E",
          muted: "#78716C",
          subtle: "#A8A29E",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          base: "#F9F8F5",
          subtle: "#F4F2EC",
          hover: "#EDEAE2",
          border: "#E7E5DF",
          highlight: "#D6D3CB",
        },
        brand: {
          50: "#F0FDF4",
          100: "#DCFCE7",
          200: "#BBF7D0",
          300: "#86EFAC",
          400: "#4ADE80",
          500: "#15803D",
          600: "#166534",
          700: "#14532D",
          800: "#0F3F22",
          900: "#0B2E18",
        },
        risk: {
          critical: "#B91C1C",
          "critical-bg": "#FEF2F2",
          warning: "#B45309",
          "warning-bg": "#FFFBEB",
          safe: "#15803D",
          "safe-bg": "#F0FDF4",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        serif: [
          "'Iowan Old Style'",
          "'Palatino Linotype'",
          "Georgia",
          "Cambria",
          "serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        paper:
          "0 1px 2px rgba(28, 25, 23, 0.04), 0 4px 12px -2px rgba(28, 25, 23, 0.06)",
        "paper-lift":
          "0 2px 6px rgba(28, 25, 23, 0.05), 0 12px 28px -6px rgba(28, 25, 23, 0.10)",
        "paper-deep":
          "0 6px 12px rgba(28, 25, 23, 0.07), 0 24px 48px -12px rgba(28, 25, 23, 0.14)",
        "forest-glow":
          "0 2px 8px rgba(20, 83, 45, 0.18), 0 8px 20px -4px rgba(20, 83, 45, 0.14)",
        "subtle-glow": "0 2px 12px -2px rgba(20, 83, 45, 0.16)",
        card: "0 1px 2px rgba(28, 25, 23, 0.04), 0 4px 12px -2px rgba(28, 25, 23, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
