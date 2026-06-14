# Modu — LACK assembly prototype (React Native / Expo / R3F)

A gesture-driven 3D furniture assembly prototype for Android, following the real
IKEA LACK side table assembly sequence. Built entirely with the technologies in
the project documentation — no game engine.

## What this implements

- **Real assembly sequence** from IKEA manual AA-1898143-1:
  - Phase 1: screw 4 hanger bolts (part `#115980`) into the tabletop corners
  - Phase 2: screw 4 legs (part `#153551`) onto the bolts
- **Actual part geometry** — the side tray renders live 3D previews of the real
  GLB parts (not text labels), so users recognise the shape they're handling.
- **Dual-control gestures (RNGH)** — long-press ring pickup, one-finger part pan,
  and a left-hand joystick that rotates the assembly, all running together.
- **Snap state machine** — green (correct), blue (close but rotate), ghost preview.
- **Per-step tools** — screwdriver, allen key, and hammer meshes that animate
  after a snap. LACK uses the screwdriver; the hammer is wired in for dowel-based
  models (e.g. BEKVÄM) — just set `tool: 'hammer'` on a step.
- **Zustand** store, **Expo Haptics** feedback, **Firebase** XP write hook.

## File map

```
App.tsx                         GestureHandlerRootView + screen
app/data/lackAssembly.ts        the assembly definition (parts, sockets, tools, sequence)
app/store/assemblyStore.ts      Zustand state machine
app/hooks/useAssemblyGestures.ts  RNGH composition (useCompeting / useSimultaneous)
app/components/AssemblyScene.tsx  R3F scene: loads GLB, raycast, snap logic
app/components/Tool.tsx         screwdriver / allen key / hammer animations
app/components/Joystick.tsx     left-hand joystick (simultaneousWith scene)
app/components/PartTray.tsx     live 3D part previews
app/screens/AssemblyScreen.tsx  wires everything + haptics + Firebase
```

## Setup

```bash
npm install
```

### 1. Add the GLB model

Download `LACK_30449908_55x55.glb` from the dataset and place it at:

```
app/assets/LACK_30449908_55x55.glb
```

> The dataset is **CC BY-NC-SA 4.0 (non-commercial)**. Fine for the academic
> prototype, but for any public/commercial release switch to the *IKEA Manuals
> at Work* dataset (CC BY 4.0). Attribute IKEA either way.

### 2. Read the real part names

The `meshName` / `socketName` fields in `lackAssembly.ts` are placeholders.
Inspect the GLB hierarchy and replace them with the real node names:

```bash
npx gltfjsx app/assets/LACK_30449908_55x55.glb
# or open in Blender and read the Outliner
```

Update each step's `meshName`, `socketName`, `target`, and `targetRotation`
to match the actual model. The `target` values are local-space metres.

### 3. Run on Android

```bash
# Expo Go for quick iteration (note the caveat below):
npx expo start

# Or a dev build on a PHYSICAL device (recommended for 3D):
npx expo run:android
```

## ⚠️ Important: test on a physical device

R3F-on-native is sensitive to the `expo-gl` version. Newer Expo SDKs ship an
`expo-gl` that older R3F builds don't match, which **breaks 3D rendering on real
devices** even when web works. This scaffold pins compatible versions (Expo SDK
51 + expo-gl 14). If you upgrade the SDK, re-verify on a physical Android phone —
**emulators give unreliable OpenGL ES results** and will mislead you.

## Tuning for learning profiles

- `LONG_PRESS_MS` in `useAssemblyGestures.ts` — increase for Case 1 (more time),
  decrease for Case 3.
- `guidanceOn` in the store — when off, the ghost preview is hidden (learner-
  directed fading, per the GVS Framework's autonomy principle).
- `snapRadius` per step — widen for users who struggle with fine positioning
  (dyspraxia), keeping the educational step-sequencing intact.

## Next steps

- Wire `writeXp()` to your Firebase backend (hook is marked in AssemblyScreen).
- Add Lottie celebration on completion.
- Add the AR "View in Room" mode (ViroReact / Expo AR).
