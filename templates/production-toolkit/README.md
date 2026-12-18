# Production Toolkit v1.0

Copy only needed files into an ADD-ON (no imports across projects). See `docs/production/PRODUCTION-TOOLKIT.md` in Master. Original generic SVG/React assets and procedural short sound cues authored for this upgrade, available to reuse in your projects. The library is NOT a Windows UI replica, a second renderer or native-editability certification. Examples are illustrative, not ready-to-render add-ons. Use actual manifest, narration hash, asset paths and editable blueprints. No third-party media included. No auto installation into old projects.

### Optional Theme 3 — Immersive POV Flat Vector
See Master Design System, Motion Direction and Production Toolkit. `src/pov/` provides anatomy/IK/FK, vector silhouette, soft lighting, depth and contact helpers plus a non-registered study example. Copy only relevant files and local imports; original procedural vector, no binary assets/dependencies. Starter remains Minimal Editorial. Geometry/source QA is not visual/native/GUI proof; adapt poses, shading, contact, safe zone and character proportions, then verify native preview. Do not retrofit old scenes.


### Organic female character — V03 reusable base (optional)
Copy `src/pov/OrganicFemaleCharacter.tsx`, `shading.mjs`, `shading.d.mts`, `geometry.mjs`, `geometry.d.mts` together into the local add-on `src/pov/`. The component draws a connected head–neck–shoulders bust in a 360×420 art space, with 3 starter identities, 6 hair options and 6 expressions. Example inside the scene SVG (drive values from the actual Remotion frame):

```tsx
<svg viewBox="0 0 360 420">
  <OrganicFemaleCharacter id="mama-s01" person="mama" hair="shoulder"
    mood="neutral" tilt={tilt} turn={turn} blink={blink} />
</svg>
```

Use an explicit unique `id` for every simultaneously mounted actor. See Master Production Toolkit §Tema 3 for supported pose ranges, lighting direction, authoring and QA boundaries. Not a full body, profile rig, identity lock, native layer certification or registered example project. Adapt local source to scene lighting and character model sheet; never automatically replace existing characters or apply to approved scenes.

### Optional grip poses for new vector shots

Copy `src/pov/Grip.tsx`, `grip.mjs` and `grip.d.mts` together. Keep each instance ID unique in the SVG. Set the transform around the whole grip. In a phone shot, place the device face at (124,38) with size 128 × 232 in the local V1 art space. The sleeve covers the arm below the wrist. For a wallet, use kind="wallet" and a body at (90,449), size 359 × 241. Match the outline to the actual prop if proportions change. For a precision pinch, put the contact at local (0,0). Put the sheet inside PinchGrip and the front lip of its pocket in front where needed. Coordinates are art units.

```tsx
<SupportGrip id="desk-phone" kind="phone" swipe={swipe}>
  <rect x={124} y={38} width={128} height={232} rx={17} fill="#25343d"/>
</SupportGrip>
```

Drive swipe, pressure, flapPose(open) and carryPose(start,end,lift,rotation) from the scene frame. Progress is 0 to 1. Hold lift at 0 until contact. Rotation uses degrees. Apply the returned transform to a sheet drawn in start coordinates or position a common local group at the returned x,y with its angle. Do not apply both. At the exact hinge midpoint show the edge with a separate thickness if needed. Customize cuff, material, contact shadows and hand position per shot. Check silhouette, near/far order, contact and release during playback per existing QA. No automatic changes to old projects.
