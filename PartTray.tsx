import React, { Suspense } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Canvas } from '@react-three/native';
import { useGLTF } from '@react-three/drei/native';
import * as THREE from 'three';
import { AssemblyDefinition, AssemblyStep } from '../data/lackAssembly';
import { useAssemblyStore } from '../store/assemblyStore';

interface TrayProps {
  definition: AssemblyDefinition;
  onPressPart: (step: AssemblyStep, screenX: number, screenY: number) => void;
}

/**
 * Renders one small live 3D preview per part by cloning the actual mesh from
 * the GLB. This replaces text chips ("Leg", "Bolt") with the real geometry the
 * user is about to handle, which matters for the cognitive-accessibility goal:
 * users recognise the shape, not a word.
 */
export function PartTray({ definition, onPressPart }: TrayProps) {
  const statuses = useAssemblyStore((s) => s.statuses);

  return (
    <View style={styles.tray} pointerEvents="box-none">
      {definition.steps.map((step) => {
        const status = statuses[step.id];
        const disabled = status !== 'pending';
        return (
          <Pressable
            key={step.id}
            disabled={disabled}
            onPressIn={(e) =>
              onPressPart(step, e.nativeEvent.pageX, e.nativeEvent.pageY)
            }
            style={[
              styles.chip,
              status === 'done' && styles.chipDone,
              status === 'locked' && styles.chipLocked,
              status === 'pending' && styles.chipActive,
            ]}
          >
            <View style={styles.preview}>
              <Canvas camera={{ position: [0, 0, 1.6], fov: 40 }}>
                <ambientLight intensity={0.7} />
                <directionalLight position={[2, 3, 2]} intensity={0.8} />
                <Suspense fallback={null}>
                  <PartPreview
                    glbAsset={definition.glbAsset}
                    meshName={step.meshName}
                  />
                </Suspense>
              </Canvas>
            </View>
            <Text style={styles.partNo}>#{step.partNumber}</Text>
            {status === 'done' && <Text style={styles.check}>✓</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

function PartPreview({
  glbAsset,
  meshName,
}: {
  glbAsset: number;
  meshName: string;
}) {
  const { scene } = useGLTF(glbAsset as any);
  const source = scene.getObjectByName(meshName) as THREE.Mesh | undefined;
  if (!source) return null;
  const clone = source.clone();
  // center + scale the clone to fit the thumbnail
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  box.getSize(size);
  const scale = 0.9 / Math.max(size.x, size.y, size.z);
  clone.position.set(0, 0, 0);
  clone.scale.setScalar(scale);
  return <SpinningPart object={clone} />;
}

function SpinningPart({ object }: { object: THREE.Object3D }) {
  const ref = React.useRef<THREE.Group>(null);
  React.useEffect(() => {
    let raf: number;
    const tick = () => {
      if (ref.current) ref.current.rotation.y += 0.02;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <group ref={ref}>
      <primitive object={object} />
    </group>
  );
}

const styles = StyleSheet.create({
  tray: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -160 }],
    gap: 8,
  },
  chip: {
    width: 76,
    height: 72,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipActive: { borderColor: 'rgba(100,160,255,0.7)', backgroundColor: 'rgba(100,160,255,0.15)' },
  chipDone: { borderColor: 'rgba(60,220,130,0.5)', backgroundColor: 'rgba(60,220,130,0.12)' },
  chipLocked: { opacity: 0.35 },
  preview: { width: 60, height: 48 },
  partNo: { color: 'rgba(255,255,255,0.55)', fontSize: 9, marginTop: 2 },
  check: { position: 'absolute', top: 4, right: 6, color: '#3ddc84', fontSize: 14 },
});
