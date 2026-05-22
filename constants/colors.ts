const brand = "#2563EB";
const brandDark = "#1D4ED8";

export default {
  brand,
  brandDark,

  light: {
    background: "#F1F5F9",
    surface: "#FFFFFF",
    header: "#2563EB",
    headerText: "#FFFFFF",
    footer: "#FFFFFF",
    footerBorder: "#E2E8F0",
    footerIcon: "#64748B",
    footerIconActive: "#2563EB",
    text: "#0F172A",
    textSecondary: "#64748B",
    tint: brand,
    tabIconDefault: "#94A3B8",
    tabIconSelected: brand,
    statusBar: "light-content" as const,
    loadingBg: "#F1F5F9",
    offlineBg: "#F1F5F9",
  },

  dark: {
    background: "#0F172A",
    surface: "#1E293B",
    header: "#1E293B",
    headerText: "#F8FAFC",
    footer: "#1E293B",
    footerBorder: "#334155",
    footerIcon: "#94A3B8",
    footerIconActive: "#60A5FA",
    text: "#F8FAFC",
    textSecondary: "#94A3B8",
    tint: "#60A5FA",
    tabIconDefault: "#475569",
    tabIconSelected: "#60A5FA",
    statusBar: "light-content" as const,
    loadingBg: "#0F172A",
    offlineBg: "#0F172A",
  },
};
