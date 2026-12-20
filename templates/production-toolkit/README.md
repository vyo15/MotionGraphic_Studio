# Production Toolkit v1.0

Copy only needed files into an ADD-ON (no imports across projects). See `docs/production/PRODUCTION-TOOLKIT.md` in Master. Original generic SVG/React assets and procedural short sound cues authored for this upgrade, available to reuse in your projects. The library is NOT a Windows UI replica, a second renderer or native-editability certification. Examples are illustrative, not ready-to-render add-ons. Use actual manifest, narration hash, asset paths and editable blueprints. No third-party media included. No auto installation into old projects.

### Optional Theme 3 — Immersive POV Flat Vector
See Master Design System, Motion Direction and Production Toolkit. `src/pov/` provides anatomy/IK/FK, vector silhouette, soft lighting, depth and contact helpers plus a non-registered study example. Copy only relevant files and local imports; original procedural vector, no binary assets/dependencies. Starter remains Minimal Editorial. Geometry/source QA is not visual/native/GUI proof; adapt poses, shading, contact, safe zone and character proportions, then verify native preview. Do not retrofit old scenes.


### Organic directed character - V04 reusable study
Copy OrganicFemaleCharacter.tsx, character-art-direction.ts, HumanVector.tsx, geometry.mjs/.d.mts, shading.mjs/.d.mts, hand-kinematics.mjs/.d.mts into the local add-on. OrganicDirectedCharacter is the preferred export (OrganicFemaleCharacter retained). Six identities, seven hair variants, eight expressions, covered hijab, controlled posture and shared room light. Modes bust / standing / seated; use actual camera, seat and support anchors, no generic 3D or all-angle body solver. Native example CharacterDirectionProof.tsx in examples; not a registered project. Read POV Authoring §5 and Production Toolkit for scope, character proof and material rules. Do not apply to historical ACC.

### Optional grip poses for new vector shots

Copy `src/pov/Grip.tsx`, `grip.mjs` and `grip.d.mts` together. Keep each instance ID unique in the SVG. Set the transform around the whole grip. In a phone shot, place the device face at (124,38) with size 128 × 232 in the local V1 art space. The sleeve covers the arm below the wrist. For a wallet, use kind="wallet" and a body at (90,449), size 359 × 241. Match the outline to the actual prop if proportions change. For a precision pinch, put the contact at local (0,0). Put the sheet inside PinchGrip and the front lip of its pocket in front where needed. Coordinates are art units.

```tsx
<SupportGrip id="desk-phone" kind="phone" swipe={swipe}>
  <rect x={124} y={38} width={128} height={232} rx={17} fill="#25343d"/>
</SupportGrip>
```

Drive swipe, pressure, flapPose(open) and carryPose(start,end,lift,rotation) from the scene frame. Progress is 0 to 1. Hold lift at 0 until contact. Rotation uses degrees. Apply the returned transform to a sheet drawn in start coordinates or position a common local group at the returned x,y with its angle. Do not apply both. At the exact hinge midpoint show the edge with a separate thickness if needed. Customize cuff, material, contact shadows and hand position per shot. Check silhouette, near/far order, contact and release during playback per existing QA. No automatic changes to old projects.

### Directed Performance & Chromatic Material v1.0
Use performance-beat.ts to sample separately authored gaze, posture, gesture intent and attention keys. PerformanceDirectionProof.tsx is a native silent example, not production story or full physical/camera solver. Chromatic material helpers in shading.mjs/.d.mts preserve base hue with five bounded form stops, local AO/bounce; MaterialField default new chromatic, family=legacy opt-in; receiverShadow receiverBase/receiverMaterial, OrganicVectorArm sharedFieldId/fieldBounds, actor materialSaturation. Actual proof/QA in Master POV Authoring §6. Historical project source not rewritten.
