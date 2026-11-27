import type { Config } from "tailwindcss";

/**
 * Every colour resolves to a CSS variable defined in app/globals.css, so the
 * whole app flips between light and dark without per-component `dark:` forks.
 * Channel-based colours support alpha modifiers: `bg-surface/80`.
 */
const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        canvas: channel("canvas"),
        surface: channel("surface"),
        elevated: channel("elevated"),
        ink: { DEFAULT: channel("ink"), 2: channel("ink-2") },
        link: channel("link"),
        action: { DEFAULT: channel("action"), hover: channel("action-hover") },
        "on-action": channel("on-action"),
        inverse: channel("inverse"),
        "on-inverse": channel("on-inverse"),
        hairline: "var(--hairline)",
        fill: { DEFAULT: "var(--fill)", 2: "var(--fill-2)", 3: "var(--fill-3)" },
        success: { DEFAULT: channel("success"), ink: channel("success-ink"), soft: "var(--success-soft)", line: "var(--success-line)" },
        warning: { DEFAULT: channel("warning"), ink: channel("warning-ink"), soft: "var(--warning-soft)", line: "var(--warning-line)" },
        danger: { DEFAULT: channel("danger"), ink: channel("danger-ink"), soft: "var(--danger-soft)", line: "var(--danger-line)" },
        scrim: "var(--scrim)",
      },
      borderColor: {
        DEFAULT: "var(--hairline)",
      },
      ringColor: {
        DEFAULT: "rgb(var(--action) / 0.5)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      /* Type scale from the spec (in-app is denser than marketing). */
      fontSize: {
        xs: ["13px", { lineHeight: "1.38", letterSpacing: "-0.01em" }], // footnote
        sm: ["15px", { lineHeight: "1.4", letterSpacing: "-0.016em" }],
        base: ["17px", { lineHeight: "1.47", letterSpacing: "-0.022em" }], // body / headline
        lg: ["19px", { lineHeight: "1.32", letterSpacing: "-0.022em" }],
        xl: ["22px", { lineHeight: "28px", letterSpacing: "-0.024em" }], // Title
        "2xl": ["28px", { lineHeight: "1.14", letterSpacing: "-0.02em" }], // H3 card title
        "3xl": ["34px", { lineHeight: "41px", letterSpacing: "-0.026em" }], // Large Title
        "4xl": ["40px", { lineHeight: "1.1", letterSpacing: "-0.03em" }],
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "10px",
        md: "10px",
        lg: "12px", // inputs
        xl: "20px", // in-app cards
        "2xl": "28px", // marketing cards, modals
        "3xl": "32px", // hero card
      },
      spacing: {
        4.5: "18px",
        18: "72px",
        22: "88px",
        30: "120px",
        32: "128px",
      },
      boxShadow: {
        "2xs": "none",
        xs: "var(--shadow-xs)",
        rest: "var(--shadow-rest), var(--highlight)",
        raised: "var(--shadow-raised), var(--highlight)",
      },
      backgroundImage: {
        "gradient-build": "var(--gradient-build)",
        "gradient-mentor": "var(--gradient-mentor)",
        "gradient-analytics": "var(--gradient-analytics)",
        "gradient-launch": "var(--gradient-launch)",
      },
      maxWidth: {
        container: "1120px",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(.25,.1,.25,1)",
        "out-expo": "cubic-bezier(.16,1,.3,1)",
      },
      scale: { 102: "1.02" },
      keyframes: {
        "toast-in": { from: { opacity: "0", transform: "translateY(-12px) scale(.98)" }, to: { opacity: "1", transform: "none" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: {
        "toast-in": "toast-in 320ms cubic-bezier(.16,1,.3,1) both",
        "fade-in": "fade-in 150ms cubic-bezier(.25,.1,.25,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
