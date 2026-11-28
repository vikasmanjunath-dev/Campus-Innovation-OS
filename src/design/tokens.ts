// Centralized design tokens for Campus Innovation OS
// All values match the monochrome premium design guidelines.
// Exported as a const for type‑safety throughout the codebase.
export const tokens = {
  colors: {
    primaryText: "#111111", // black
    secondaryText: "#666666", // dark grey
    mutedText: "#999999", // muted grey
    background: "#F4F4F4", // soft white / light grey sections
    cardBg: "#FFFFFF", // white cards
    border: "#E5E5E5", // thin borders
    primaryBtn: "#111111", // black button bg
    btnText: "#FFFFFF", // white button text
    hoverBg: "#F0F0F0", // subtle hover background
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
    "2xl": "32px",
  },
  radius: {
    sm: "4px",
    md: "8px",
    lg: "12px",
  },
  font: {
    family: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif",
    weightBold: "800",
    weightNormal: "400",
  },
} as const;
