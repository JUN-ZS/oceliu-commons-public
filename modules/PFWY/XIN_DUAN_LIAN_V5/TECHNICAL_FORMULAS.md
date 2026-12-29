# PFWY ·《心斷連》V5 — Six Technical Formula Cards

以下數值和參數依現有公開頁的六張 TECH card 抄錄，屬該頁對 V5 render path 的規格描述。它們不是本文件重新執行渲染後的新測量，也不代表所有輸入素材已可 clean-room 重建。

## TECH 01 — 120 unique plates / 8F smootherstep / four-part assembly

- n_plates = 120, SHA-256 deduplicated; minimum resolution 2684×1472; U01 excluded; 0 fake 640p four-grid plates.
- Unsharp = 1.15 × original − 0.15 × Gaussian(σ=1.0), after INTER_AREA scaling.
- 40.0 frames per plate (1.667s); 8-frame overlap; quintic smootherstep: x³(x(6x−15)+10).
- Encoder described by the page: libx264 superfast, CRF 19, yuv420p, bf=0, g=48; four parallel chunks concatenated with -c:v copy; 19.69 Mbps; AAC-LC 48 kHz / 192 kbps.

Question retained by the source: does a fixed 40F plate interval plus 8F overlap suppress long phrases or fast fragmented beats?

## TECH 02 — 96F / 24F dual-frequency camera motion

- lf_ang = sin(2π·f/96.0) × (1.15 + 0.55 × lf_macro[f]) degrees.
- hf_ang = sin(2π·f/24.0) × (0.18 + 0.16 × sub_bass[f]) degrees.
- zoom = 1.032 + 0.028·smootherstep(p_frac) + bass/sub/vocal-dependent increment.
- pan_x = sin(2π·f/96.0 + 0.6) × 18px; pan_y = cos(2π·f/96.0) × 10px.
- One resampling pass: cv2.warpAffine(INTER_LINEAR, BORDER_REPLICATE).

The source explicitly frames INTER_LINEAR sharpness loss versus INTER_CUBIC as a speed / detail trade-off, not as a universally better choice.

## TECH 03 — RGB onion-skin / Sobel contour micro-tremor

- Trigger: bass_hit OR sub>0.44 OR high>0.58 OR (voc_spike AND voc_imp>0.66).
- Sobel mask: 480×270 grayscale gradient magnitude, normalized by the 95th percentile, then upsampled to 1920×1080.
- strength = min(1.0, max(sub, hi, 0.85·vi) × (1.15 if bass_hit else 0.72)).
- Red/blue channel offset: dx=round(6+12·strength), R +dx / B −dx; dy=round(sin(t·38.0)·3·strength).
- Blend weight = edge_mask × 0.48 × strength; bass_hit adds a 0.12 previous-frame ghost.

Open question: does 95th-percentile normalization amplify noise in low-contrast fog scenes?

## TECH 04 — 13 clip inserts / 139 events / face repulsion

- Source pool: 13 HD clips, each cached as 60 frames at 544×306; 139 scheduled events; seed 20261227; 2–3 concurrent depth layers.
- Face repulsion: center (0.50W, 0.38H), ellipse rx=320px / ry=235px; repulsion=(1−d)×0.92.
- Border guard: BorderA=0; outer 2px alpha forced to zero.
- Tier 0: 256×144, 4.0–5.5s, alpha 0.46–0.56, 5×5 Gaussian σ=1.3.
- Tier 1: 400×225, 3.1–4.4s, alpha 0.64–0.75.
- Tier 2: 544×306, 2.5–3.6s, alpha 0.78–0.88, low-bass scale 1+0.045·sub.

The static ellipse is a known limitation for strongly off-centre faces, two-person compositions or steep angles.

## TECH 05 — four-channel 1px ripple / 1,104 events / 425 gear cells

- Audio triggers described: 2,427 vocal spikes, 649 bass shocks, 32-band FFT.
- Lifecycle: env_in=sigmoid(k·(u−0.08)), k∈[11,18]; env_out=smootherstep((1−u)/0.44), zero after u>0.96.
- Dissolve: smootherstep((u−0.42)/0.55), then 0.25× pyramid-Gaussian blur.
- 1px LINE_AA amplitude = (1.6 + 3.8·max(vi,hi,0.85·sb)) × (1.35 if shock else 1.0).
- Micro-jitter = (0.65·sin(17θ+3.4f+s)+0.35·cos(29θ−4.7f))·amplitude; glass alpha 0.42 / 0.46 / 0.34.
- Four channels: 4GRID5AXIS (217 events, five zones × five axes, 32% split); YOLO_LEAP (269 events, 48% split, deterministic OpenCV disclosure); CELL_GEAR (425, angular speed ±1.8–3.6 rad/s, 8/10/12/16 teeth); AMBIENT (193, inverse weight of fly_xb).
- Reported combined density: mean 12.10, peak 23 concurrent 1px ripples; 1,104 total events.

The source explicitly discloses YOLO_LEAP as deterministic OpenCV HSV / contour / gradient logic, not a trained Ultralytics or PyTorch weight model.

## TECH 06 — 45-line vocal-snapped kinetic lyrics

- Onset snap: search a ±5F window for the peak of 0.60·voc_impulse + 0.40·voc_flux.
- Per-character release: CDF = 60% vocal energy + 40% uniform rhythm; key word scale 1.26×.
- Elastic overshoot: 1.44 → 0.95 → 1.00; RGB prism offset gdx=5+7·max(sub,vi).
- Layout: six neon palettes, five motion layouts (WAVE_ARC, STAGGER_BURST, ARC_CROWN, GLITCH_PRISM, SWEEP_IMPACT), seven face-exclusion anchors.

Open question: do shifting lyric positions and prism effects increase reading load on small mobile screens?

## Independent comparison tracks (not merged into the V5 master)

The source page records V148.115 Study A (V6, 415.85 MiB, 52 lyric lines, 1,153 ripples, 141 fly-ins, 1,775 onion-skin frames) and Study B (V5-ALT, 354.01 MiB, 51 lyric lines, 1,203 ripples, 139 fly-ins). The earlier 104P / 259.89 MB result is marked SUPERSEDED_READ_ONLY. These comparison outputs must not be relabelled as the V5 master.
