import { create } from "zustand";

interface SelectionDraftStore {
  //state
  drafts: Map<string, string>;

  //actions
  getDraft: (inputKey: string) => string | undefined;
  setDrafts: (inputKeys: string[], value: string) => void;
  deleteDrafts: (inputKeys: string[]) => void;
  clearDrafts: () => void;
}

//selectors
export const selectDrafts = (state: SelectionDraftStore) => state.drafts;

export const useSelectionDraftStore = create<SelectionDraftStore>(
  (set, get) => ({
    drafts: new Map(),

    getDraft: (inputKey) => {
      return get().drafts.get(inputKey);
    },

    setDrafts: (inputKeys, value) => {
      set((state) => {
        const drafts = new Map(state.drafts);

        for (const inputKey of inputKeys) {
          drafts.set(inputKey, value);
        }

        return { drafts };
      });
    },

    deleteDrafts: (inputKeys) => {
      set((state) => {
        const drafts = new Map(state.drafts);
        let changed = false;

        for (const inputKey of inputKeys) {
          if (drafts.delete(inputKey)) {
            changed = true;
          }
        }

        return changed ? { drafts } : state;
      });
    },

    clearDrafts: () => {
      set((state) => {
        if (state.drafts.size === 0) return state;

        return { drafts: new Map() };
      });
    },
  }),
);

export const { getDraft, setDrafts, deleteDrafts, clearDrafts } =
  useSelectionDraftStore.getState();
