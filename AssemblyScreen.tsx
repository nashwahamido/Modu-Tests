import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Canvas } from '@react-three/native';
import { GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

import { LACK_ASSEMBLY, AssemblyStep } from '../data/lackAssembly';
import { useAssemblyStore } from '../store/assemblyStore';
import { useAssemblyGestures } from '../hooks/useAssemblyGestures';
import { AssemblyScene } from '../components/AssemblyScene';
import { Joystick } from '../components/Joystick';
import { PartTray } from '../components/PartTray';
// import { writeXp } from '../services/firebase'; // your Firebase wrapper

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export function AssemblyScreen() {
  const store = useAssemblyStore();
  const def = LACK_ASSEMBLY;

  // Refs shared with the R3F scene (read every frame on the JS thread).
  const pointerNDC = useRef<{ x: number; y: number } | null>(null);
  const joystick = useRef({ x: 0, y: 0 });
  const sceneGroupRef = useRef<any>(null);
  const [ringProgress, setRingProgress] = useState<number | null>(null);

  useEffect(() => {
    store.init(def);
  }, []);

  // Convert a screen touch into normalized device coords for raycasting.
  const toNDC = (x: number, y: number) => ({
    x: (x / SCREEN_W) * 2 - 1,
    y: -(y / SCREEN_H) * 2 + 1,
  });

  const gestures = useAssemblyGestures({
    onPickupProgress: (p, x, y) => setRingProgress(p),
    onPickupComplete: (x, y) => {
      setRingProgress(null);
      const step = store.currentStep();
      if (step && store.canPickUp(step.id)) {
        store.pickUp(step.id, step.meshName);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        pointerNDC.current = toNDC(x, y);
      }
    },
    onPickupCancel: () => setRingProgress(null),
    onHeldMove: (x, y) => {
      pointerNDC.current = toNDC(x, y);
    },
    onRelease: () => {
      if (store.snapState === 'near_correct') {
        const step = store.currentStep();
        store.dropSuccess();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // fire the tool animation + snap on the scene group
        if (sceneGroupRef.current?.commitSnap && step) {
          sceneGroupRef.current.commitSnap(step);
        }
        // On full completion, persist XP to Firebase.
        if (useAssemblyStore.getState().completed) {
          // writeXp(useAssemblyStore.getState().xp);
        }
      } else {
        store.dropCancel();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      }
      pointerNDC.current = null;
    },
  });

  const step = store.currentStep();
  const phase = step?.partNumber === '115980' ? 'Hanger bolts' : 'Legs';

  return (
    <View style={styles.root}>
      {/* 3D canvas with scene gestures attached */}
      <GestureDetector gesture={gestures.sceneGesture}>
        <View style={StyleSheet.absoluteFill}>
          <Canvas camera={{ position: [0, 1.4, 2.2], fov: 45 }}>
            <ambientLight intensity={0.55} />
            <directionalLight position={[3, 6, 4]} intensity={0.85} castShadow />
            <directionalLight position={[-3, 2, -2]} intensity={0.25} color="#6688ff" />
            <AssemblyScene
              definition={def}
              pointerNDC={pointerNDC}
              joystick={joystick}
              ref={sceneGroupRef}
            />
          </Canvas>
        </View>
      </GestureDetector>

      {/* Step panel */}
      <View style={styles.stepPanel}>
        <Text style={styles.phase}>{phase}</Text>
        <Text style={styles.instruction}>
          {store.completed ? 'LACK side table assembled! +' + store.xp + ' XP' : step?.instruction}
        </Text>
        <Text style={styles.sub}>
          {store.completed ? 'Saved to your room' : `Part #${step?.partNumber} · long-press it to pick up`}
        </Text>
      </View>

      {/* XP counter */}
      <Text style={styles.xp}>{store.xp} XP</Text>

      {/* Live 3D part previews */}
      <PartTray
        definition={def}
        onPressPart={(s: AssemblyStep, sx: number, sy: number) => {
          pointerNDC.current = toNDC(sx, sy);
        }}
      />

      {/* Left-hand joystick, simultaneous with the scene gesture */}
      <Joystick vector={joystick} sceneGesture={gestures.sceneGesture} />

      {/* Pickup progress ring overlay */}
      {ringProgress !== null && <Text style={styles.ringHint}>Hold…</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#16162a' },
  stepPanel: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    backgroundColor: 'rgba(20,20,40,0.85)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 22,
    alignItems: 'center',
    maxWidth: 320,
  },
  phase: { color: '#64b4ff', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  instruction: { color: 'white', fontSize: 14, fontWeight: '500', textAlign: 'center' },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 2, textAlign: 'center' },
  xp: { position: 'absolute', top: 18, right: 18, color: '#ffb828', fontSize: 14, fontWeight: '600' },
  ringHint: { position: 'absolute', bottom: 140, alignSelf: 'center', color: 'rgba(255,255,255,0.6)' },
});
