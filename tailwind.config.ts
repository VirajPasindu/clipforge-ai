import type { Config } from "tailwindcss";

// Design tokens for ClipForge AI.
// Aesthetic direction: an editing-bay, not a generic "AI SaaS" gradient page.
// Base is a near-black timeline charcoal; accent is "record" red used sparingly
// as a signal color (recording indicator / live marker), not a wash.
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0A0B0F", // page background — timeline charcoal
          900: "#101218",
          800: "#171A22",
          700: "#20242F",
          600: "#2B3040",
          500: "#3D4356",
        },
        paper: {
          100: "#F4F5F7", // primary text on dark
          400: "#9CA3B4", // secondary text
        },
        signal: {
          DEFAULT: "#FF4D4D", // record-indicator red, the one accent
          dim: "#B23838",
        },
        accent: {
          DEFAULT: "#5EEAD4", // waveform teal — secondary highlight, used rarely
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};

export default config;
