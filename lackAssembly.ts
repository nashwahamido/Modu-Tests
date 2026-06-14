/**
 * LACK side table (article 30449908, 55x55) assembly definition.
 *
 * Sequence reverse-engineered from IKEA assembly manual AA-1898143-1:
 *   Phase 1 - screw 4 hanger bolts (part #115980) into the underside corners
 *   Phase 2 - screw 4 legs (part #153551) onto the seated bolts
 *
 * The `meshName` fields must match the node names inside the GLB from the
 * IKEA 3D Assembly Dataset. Open LACK_30449908_55x55.glb in Blender (or run
 * `npx gltfjsx LACK_30449908_55x55.glb`) to read the exact hierarchy names,
 * then paste them here. The placeholder names below follow the dataset's
 * typical convention.
 */

export type ToolKind = 'screwdriver' | 'hammer' | 'allen_key' | 'hand';

export interface AssemblyStep {
  id: string;
  /** Part number printed in the real IKEA manual, shown to the user. */
  partNumber: string;
  /** Human label for the part. */
  label: string;
  /** Node name of this part inside the GLB. */
  meshName: string;
  /** Node name of the socket/anchor this part snaps to. */
  socketName: string;
  /** Local-space target position [x, y, z] in metres (GLB is in metres). */
  target: [number, number, number];
  /** Target rotation as Euler [x, y, z] in radians. */
  targetRotation: [number, number, number];
  /** Which tool animates after the snap completes. */
  tool: ToolKind;
  /** Distance (metres) within which the green "correct" snap state triggers. */
  snapRadius: number;
  /** Short instruction shown in the step panel. */
  instruction: string;
}

export interface AssemblyDefinition {
  modelId: string;
  modelName: string;
  glbAsset: number; // require('../assets/LACK_...glb')
  /** Parts that are placed before the user starts (e.g. the tabletop). */
  baseMeshNames: string[];
  steps: AssemblyStep[];
  xpPerStep: number;
  xpBonusOnComplete: number;
}

export const LACK_ASSEMBLY: AssemblyDefinition = {
  modelId: 'LACK_30449908_55x55',
  modelName: 'LACK side table',
  // Drop the dataset GLB into app/assets/ and point this require at it.
  glbAsset: require('../assets/LACK_30449908_55x55.glb'),
  baseMeshNames: ['Tabletop', 'Top_panel'],
  xpPerStep: 10,
  xpBonusOnComplete: 40,
  steps: [
    // ---- Phase 1: hanger bolts (#115980) ----
    {
      id: 'bolt_0',
      partNumber: '115980',
      label: 'Hanger bolt',
      meshName: 'Screw_115980_1',
      socketName: 'Socket_corner_1',
      target: [-0.22, 0.04, -0.22],
      targetRotation: [0, 0, 0],
      tool: 'screwdriver',
      snapRadius: 0.07,
      instruction: 'Screw the hanger bolt into the front-left corner',
    },
    {
      id: 'bolt_1',
      partNumber: '115980',
      label: 'Hanger bolt',
      meshName: 'Screw_115980_2',
      socketName: 'Socket_corner_2',
      target: [0.22, 0.04, -0.22],
      targetRotation: [0, 0, 0],
      tool: 'screwdriver',
      snapRadius: 0.07,
      instruction: 'Screw the hanger bolt into the front-right corner',
    },
    {
      id: 'bolt_2',
      partNumber: '115980',
      label: 'Hanger bolt',
      meshName: 'Screw_115980_3',
      socketName: 'Socket_corner_3',
      target: [-0.22, 0.04, 0.22],
      targetRotation: [0, 0, 0],
      tool: 'screwdriver',
      snapRadius: 0.07,
      instruction: 'Screw the hanger bolt into the back-left corner',
    },
    {
      id: 'bolt_3',
      partNumber: '115980',
      label: 'Hanger bolt',
      meshName: 'Screw_115980_4',
      socketName: 'Socket_corner_4',
      target: [0.22, 0.04, 0.22],
      targetRotation: [0, 0, 0],
      tool: 'screwdriver',
      snapRadius: 0.07,
      instruction: 'Screw the hanger bolt into the back-right corner',
    },
    // ---- Phase 2: legs (#153551) ----
    {
      id: 'leg_0',
      partNumber: '153551',
      label: 'Leg',
      meshName: 'Leg_153551_1',
      socketName: 'Screw_115980_1',
      target: [-0.22, -0.28, -0.22],
      targetRotation: [0, 0, 0],
      tool: 'hand',
      snapRadius: 0.08,
      instruction: 'Screw the leg onto the front-left hanger bolt',
    },
    {
      id: 'leg_1',
      partNumber: '153551',
      label: 'Leg',
      meshName: 'Leg_153551_2',
      socketName: 'Screw_115980_2',
      target: [0.22, -0.28, -0.22],
      targetRotation: [0, 0, 0],
      tool: 'hand',
      snapRadius: 0.08,
      instruction: 'Screw the leg onto the front-right hanger bolt',
    },
    {
      id: 'leg_2',
      partNumber: '153551',
      label: 'Leg',
      meshName: 'Leg_153551_3',
      socketName: 'Screw_115980_3',
      target: [-0.22, -0.28, 0.22],
      targetRotation: [0, 0, 0],
      tool: 'hand',
      snapRadius: 0.08,
      instruction: 'Screw the leg onto the back-left hanger bolt',
    },
    {
      id: 'leg_3',
      partNumber: '153551',
      label: 'Leg',
      meshName: 'Leg_153551_4',
      socketName: 'Screw_115980_4',
      target: [0.22, -0.28, 0.22],
      targetRotation: [0, 0, 0],
      tool: 'hand',
      snapRadius: 0.08,
      instruction: 'Screw the leg onto the back-right hanger bolt',
    },
  ],
};
