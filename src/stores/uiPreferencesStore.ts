import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ExperienceMode = 'full' | 'lite';

interface UiPreferencesState {
  experienceMode: ExperienceMode;
  radarWidgetExpanded: boolean;
  refugeSceneOverrides: Record<string, string>;
  setExperienceMode: (mode: ExperienceMode) => void;
  setRadarWidgetExpanded: (expanded: boolean) => void;
  toggleRadarWidgetExpanded: () => void;
  setRefugeSceneOverride: (characterId: string, tierId: string | null) => void;
}

export const useUiPreferencesStore = create<UiPreferencesState>()(
  persist(
    (set) => ({
      experienceMode: 'full',
      radarWidgetExpanded: true,
      refugeSceneOverrides: {},
      setExperienceMode: (experienceMode) => set({ experienceMode }),
      setRadarWidgetExpanded: (radarWidgetExpanded) => set({ radarWidgetExpanded }),
      toggleRadarWidgetExpanded: () =>
        set((state) => ({ radarWidgetExpanded: !state.radarWidgetExpanded })),
      setRefugeSceneOverride: (characterId, tierId) =>
        set((state) => {
          const next = { ...state.refugeSceneOverrides };
          if (tierId === null) {
            delete next[characterId];
          } else {
            next[characterId] = tierId;
          }
          return { refugeSceneOverrides: next };
        }),
    }),
    {
      name: 'lira_ui_prefs',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        experienceMode: state.experienceMode,
        radarWidgetExpanded: state.radarWidgetExpanded,
        refugeSceneOverrides: state.refugeSceneOverrides,
      }),
    },
  ),
);
