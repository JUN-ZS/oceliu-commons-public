# OCELIU Commons — Architecture

## Runtime layers

| Layer | File | Responsibility |
|---|---|---|
| Document shell | index.html | Five views, semantic structure, navigation and interaction targets |
| Presentation | assets/css/oceliu-commons.css | Extracted CSS; no external stylesheet |
| Structured content | assets/js/oceliu-data.js | Node, Snack branch, 2.5D layer, BYTE TWIST, Poison Group, preset and insurance data |
| Behavior | assets/js/oceliu-commons.js | Canvas, navigation, sliders, timeline, reconciliation lab and Spore exporter |
| Module map | data/MODULE_INDEX.json | Machine-readable route from runtime views to module documentation |
| Contracts | schemas/ | JSON schema contracts for local exports |
| Validation | tools/ + tests/ | Offline static-reference, privacy-pattern and structure checks |

The original page is intentionally kept as a single entry point. The first refactor splits style, behavior and stable content data without adding a bundler, server, CDN or module loader. This preserves direct static hosting and local-file use.

## Data ownership

assets/js/oceliu-data.js is the runtime source for structured arrays. The view renderer reads those arrays; it does not fetch them remotely. Module README files explain the meaning and boundaries but do not replace the executable source.

## Five views

- view-home: Commons entry and node orbit.
- view-snack: Branch A/B/C, 2.5D, seven BYTE TWIST checks.
- view-works: PFWY XDL V5 evolution, formulas, poison groups and 20×10s timeline.
- view-mycelium: receiver-owned reconciliation simulation and local Spore exporter.
- view-inquiry: C/P/S/H inquiry sandbox, G-32 adoption counter and five insurance layers.

## Deliberate non-goals

This repository does not implement server intake, login, persistent cloud notes, real Peer Mesh transport, identity verification, signed acknowledgements or automated publishing of source-Hub files.
