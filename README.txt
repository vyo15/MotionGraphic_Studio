OGSI — CURATED ACQUISITION KIT (DRAFT)
Extract outside MotionGraphic_Studio. Node 22 + FFmpeg on PATH required.
1. node acquire.mjs --plan
2. node acquire.mjs --download
   Or: node acquire.mjs --local <extracted pinned upstream repository>
3. Open OGSI-candidates/audition.html in Edge or Chrome (Offline WAV).
Originals are preserved; WAV conversion PCM16 48k at -3 dB, no trim, pitch or compression.
The manifest contains 24 pinned paths, expected sizes, SHA-256, provenance, and proposed use.
The acquisition aborts on failed source checksum, invalid PCM, unexpected duration, or exact decoded duplicate. No overwrite; temporary folder removed on failure.
This is staging only: no catalog.json, no Master registration, no Sound ACC, no automatic selection changes. Review sync point, character (recorded vs synthetic), and audio fit before importing. Source OGG is lossy; decoding does not increase fidelity. Review export JSON is not a Master preference file.
License audio: CC0-1.0; index metadata: MIT; source repository and original creators referenced in candidates.json. The supplied manifest is a selected list and original editorial use annotations, not the complete upstream index.
