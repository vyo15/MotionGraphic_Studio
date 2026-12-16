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
