import { create } from 'zustand';
import { AssemblyDefinition, AssemblyStep } from '../data/lackAssembly';

export type SnapState = 'idle' | 'held' | 'near_rotation' | 'near_correct';
export type PartStatus = 'locked' | 'pending' | 'done';

interface HeldPart {
  stepId: string;
  meshName: string;
}

interface AssemblyState {
  definition: AssemblyDefinition | null;
  /** Status keyed by step id. Only the current step is 'pending'. */
  statuses: Record<string, PartStatus>;
  currentStepIndex: number;
  held: HeldPart | null;
  snapState: SnapState;
  xp: number;
  guidanceOn: boolean; // learner-autonomy toggle (Case 1/2/3)
  completed: boolean;

  init: (def: AssemblyDefinition) => void;
  currentStep: () => AssemblyStep | null;
  canPickUp: (stepId: string) => boolean;
  pickUp: (stepId: string, meshName: string) => void;
  setSnapState: (s: SnapState) => void;
  dropSuccess: () => void;
  dropCancel: () => void;
  toggleGuidance: () => void;
  reset: () => void;
}

export const useAssemblyStore = create<AssemblyState>((set, get) => ({
  definition: null,
  statuses: {},
  currentStepIndex: 0,
  held: null,
  snapState: 'idle',
  xp: 0,
  guidanceOn: true,
  completed: false,

  init: (def) => {
    const statuses: Record<string, PartStatus> = {};
    def.steps.forEach((s, i) => {
      statuses[s.id] = i === 0 ? 'pending' : 'locked';
    });
    set({
      definition: def,
      statuses,
      currentStepIndex: 0,
      held: null,
      snapState: 'idle',
      xp: 0,
      completed: false,
    });
  },

  currentStep: () => {
    const { definition, currentStepIndex } = get();
    if (!definition) return null;
    return definition.steps[currentStepIndex] ?? null;
  },

  canPickUp: (stepId) => get().statuses[stepId] === 'pending' && !get().held,

  pickUp: (stepId, meshName) => {
    if (!get().canPickUp(stepId)) return;
    set({ held: { stepId, meshName }, snapState: 'held' });
  },

  setSnapState: (s) => set({ snapState: s }),

  dropSuccess: () => {
    const { definition, currentStepIndex, held, statuses, xp } = get();
    if (!definition || !held) return;
    const newStatuses = { ...statuses, [held.stepId]: 'done' as PartStatus };
    const nextIndex = currentStepIndex + 1;
    const isComplete = nextIndex >= definition.steps.length;

    if (!isComplete) {
      newStatuses[definition.steps[nextIndex].id] = 'pending';
    }

    set({
      statuses: newStatuses,
      currentStepIndex: isComplete ? currentStepIndex : nextIndex,
      held: null,
      snapState: 'idle',
      xp:
        xp +
        definition.xpPerStep +
        (isComplete ? definition.xpBonusOnComplete : 0),
      completed: isComplete,
    });
    // isComplete is the signal to write XP to Firebase (see AssemblyScreen).
  },

  dropCancel: () => set({ held: null, snapState: 'idle' }),

  toggleGuidance: () => set((s) => ({ guidanceOn: !s.guidanceOn })),

  reset: () => {
    const def = get().definition;
    if (def) get().init(def);
  },
}));
