import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#714B67",
          hover: "#5F3F57",
        },
        accent: "#017E84",
        app: {
          background: "#F6F7F9",
          card: "#FFFFFF",
          border: "#E5E7EB",
          text: "#1F2937",
          muted: "#6B7280",
          success: "#28A745",
          warning: "#F4A100",
          danger: "#DC3545",
          info: "#3B82F6",
        },
      },
      boxShadow: {
        erp: "0 8px 22px rgba(31, 41, 55, 0.06)",
      },
      borderRadius: {
        erp: "8px",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [animate],
} satisfies Config;
