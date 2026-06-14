import { useMemo } from 'react';
import {
  Gesture,
  useLongPressGesture,
  usePanGesture,
  useCompetingGestures,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';

/**
 * Implements the dual-control interaction contract:
 *
 *  - Long-press on a part fills the pickup ring, then enters HOVER mode.
 *    `useCompetingGestures(longPress, pan)` means the long-press wins and
 *    cancels an accidental pan on the same part (RNGH docs: "you would not
 *    want the component to move after the long press activates").
 *
 *  - Once held, one finger pans the part while the joystick (a separate
 *    component) rotates the assembly. Those run together via
 *    `useSimultaneousGestures`. The joystick gesture itself is linked to the
 *    scene with the `simultaneousWith` relation (see Joystick.tsx) so the two
 *    components recognise touches at the same time.
 *
 * Coordinates are passed back to JS via runOnJS so the R3F scene (which lives
 * on the JS thread) can raycast and update the held part position.
 */

export interface GestureCallbacks {
  onPickupProgress: (progress: number, x: number, y: number) => void;
  onPickupComplete: (x: number, y: number) => void;
  onPickupCancel: () => void;
  onHeldMove: (x: number, y: number) => void;
  onRelease: () => void;
}

const LONG_PRESS_MS = 450; // tunable per learning profile (Case 1 longer, Case 3 shorter)

export function useAssemblyGestures(cb: GestureCallbacks) {
  return useMemo(() => {
    const longPress = useLongPressGesture({
      minDuration: LONG_PRESS_MS,
      maxDistance: 12,
      onBegin: (e) => {
        'worklet';
        runOnJS(cb.onPickupProgress)(0, e.x, e.y);
      },
      onActivate: (e) => {
        'worklet';
        runOnJS(cb.onPickupComplete)(e.x, e.y);
      },
      onFinalize: (e, success) => {
        'worklet';
        if (!success) runOnJS(cb.onPickupCancel)();
      },
    });

    const pan = usePanGesture({
      onUpdate: (e) => {
        'worklet';
        runOnJS(cb.onHeldMove)(e.x, e.y);
      },
      onEnd: () => {
        'worklet';
        runOnJS(cb.onRelease)();
      },
    });

    // Long-press has priority; pan only moves the part *after* pickup activates.
    const pickup = useCompetingGestures(longPress, pan);

    // Pan-while-held and the (cross-component) joystick run simultaneously.
    const scene = useSimultaneousGestures(pickup);

    return { sceneGesture: scene, panRef: pan, longPressRef: longPress };
  }, [cb]);
}
