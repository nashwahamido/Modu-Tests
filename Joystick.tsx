import React, { useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
} from 'react-native-reanimated';

interface JoystickProps {
  /** Shared ref the scene reads each frame to rotate the assembly. */
  vector: React.MutableRefObject<{ x: number; y: number }>;
  /** Pass the scene's pan gesture so we can mark them simultaneous. */
  sceneGesture?: any;
}

const MAX_R = 34;

/**
 * Left-hand joystick that rotates the focused assembly. It lives in its own
 * GestureDetector (a separate component from the 3D canvas), so it uses the
 * `simultaneousWith` relation to coexist with the scene gesture rather than a
 * composition hook (those are only for gestures on the same component).
 */
export function Joystick({ vector, sceneGesture }: JoystickProps) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  const setVector = (x: number, y: number) => {
    vector.current = { x, y };
  };

  let pan = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      const r = Math.min(Math.hypot(e.translationX, e.translationY), MAX_R);
      const a = Math.atan2(e.translationY, e.translationX);
      tx.value = Math.cos(a) * r;
      ty.value = Math.sin(a) * r;
      runOnJS(setVector)(tx.value / MAX_R, ty.value / MAX_R);
    },
    onEnd: () => {
      'worklet';
      tx.value = 0;
      ty.value = 0;
      runOnJS(setVector)(0, 0);
    },
  });

  if (sceneGesture) pan = pan.simultaneousWith(sceneGesture);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }],
  }));

  return (
    <View style={styles.zone} pointerEvents="box-none">
      <GestureDetector gesture={pan}>
        <View style={styles.base}>
          <Animated.View style={[styles.thumb, thumbStyle]} />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: { position: 'absolute', bottom: 28, left: 24, width: 100, height: 100 },
  base: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
});
