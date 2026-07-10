import { create } from "zustand";

export type CityCode = "DEL" | "BLR" | "BOM";
export type ThemeMode = "dark" | "light";

interface AppState {
  selectedCity: CityCode;
  setSelectedCity: (code: CityCode) => void;

  selectedWardId: number | null;
  setSelectedWardId: (id: number | null) => void;

  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;

  aiAssistantOpen: boolean;
  setAiAssistantOpen: (open: boolean) => void;
  toggleAiAssistant: () => void;

  alertsOpen: boolean;
  setAlertsOpen: (open: boolean) => void;

  reportDialogOpen: boolean;
  setReportDialogOpen: (open: boolean) => void;
  reportData: { type: "pdf" | "csv" | "excel" | "geojson"; wardId?: number; cityCode?: string } | null;
  setReportData: (data: { type: "pdf" | "csv" | "excel" | "geojson"; wardId?: number; cityCode?: string } | null) => void;
}

const storedTheme = (typeof localStorage !== "undefined" ? localStorage.getItem("uaqi-theme") : null) as ThemeMode | null;

export const useAppStore = create<AppState>((set) => ({
  selectedCity: "DEL",
  setSelectedCity: (code) => set({ selectedCity: code, selectedWardId: null }),

  selectedWardId: null,
  setSelectedWardId: (id) => set({ selectedWardId: id }),

  theme: storedTheme || "dark",
  setTheme: (t) => {
    localStorage.setItem("uaqi-theme", t);
    set({ theme: t });
  },
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === "dark" ? "light" : "dark";
      localStorage.setItem("uaqi-theme", next);
      return { theme: next };
    }),

  aiAssistantOpen: false,
  setAiAssistantOpen: (open) => set({ aiAssistantOpen: open }),
  toggleAiAssistant: () => set((s) => ({ aiAssistantOpen: !s.aiAssistantOpen })),

  alertsOpen: false,
  setAlertsOpen: (open) => set({ alertsOpen: open }),

  reportDialogOpen: false,
  setReportDialogOpen: (open) => set({ reportDialogOpen: open }),
  reportData: null,
  setReportData: (data) => set({ reportData: data, reportDialogOpen: !!data }),
}));
