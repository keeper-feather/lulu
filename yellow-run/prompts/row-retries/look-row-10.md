Create Codex v2 pet look row 10 for `vip-lulu-yellow` as exactly 8 full-body frames in this order: 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5.

Use the canonical base, standard contact sheet, layout guide, approved four-cardinal strip, and `qa/look-mechanics.md`. Draw the complete eight-pose row as one coherent animation family, interpolating even 22.5-degree steps between the cardinal pose families. Keep the same pet identity, face construction, materials, palette, markings, and props. Each direction must read correctly at pet size and join continuously at the 000 and 180 boundaries.

Use the approved natural pose families and completed row 9: planted head/upper-face pitched-down `180`, three-quarter screen-left `270`, and broadly frontal up `000`. Turn smoothly into the left-facing family and then smoothly out of it toward up. Changing side-tuft visibility and modest belly perspective are allowed when they advance continuously and preserve identity. Never reveal the back, reverse to screen-right, or rotate the whole sprite as a flat image. Both feet and the lower-body baseline remain planted.

PROJECTION-SCALE CLOSURE: preserve one consistent underlying character scale and planted baseline, but allow the visible occupied area to change naturally with pose perspective. The first `180` pose must match row-9 `157.5` in height, width, lower-body center, and occupied area. From the three-quarter `270` family through `292.5`, `315`, and `337.5`, progressively unfold toward the larger broadly frontal `000` projection. `337.5` must be close to `000` in occupied height/area and center, not remain at the smaller side-view footprint. The attached positive guide shows this gradual projection-size ramp.

LATE-ARC REPAIR: preserve the newer rejected row's corrected smaller scale and `180` boundary, but fix its last two poses. After `270` screen-left, `292.5`, `315`, and `337.5` must all remain on the viewer's SCREEN-LEFT side while their vertical component moves upward. They must never flip into a screen-right three-quarter pose. `337.5` is almost up-facing with only a small screen-left cue and must connect directly to `000` up.

FULL POSITIVE GUIDE: the attached eight-slot positive guide contains only the intended construction path at the corrected scale: `180`, `202.5`, `225`, `247.5`, `270`, `292.5`, `315`, `337.5`. Use it as the complete direction and registration blueprint, then redraw the entire row as one coherent high-resolution family. Do not paste or trace its low-resolution cells into the output. Preserve the guide's screen-left late arc; at `337.5`, keep a small visible screen-left pupil/beak/face cue while remaining almost up-facing. Never swing through screen-right.

FINAL-CELL EDGE REPAIR: the latest near-pass row preserved the desired projection ramp but `315` reached the final 192x208 cell edge after deterministic shared registration. Redraw the full row with generous green-only padding around every pose. Keep `315` visibly smaller than the more frontal `337.5`, center both poses, and keep all feathers, forelock, side tufts, belly, and feet safely inside their invisible slots. Do not solve this by shrinking only one isolated final cell; redraw the coherent family so the late size ramp remains smooth.

DIAGNOSED FORELOCK ENVELOPE: the edge contact is specifically the orange forehead curl at `315` (and nearly at `337.5`), not the body or feet. Preserve the correct body projection size and bottom baseline. Redraw the late forelock as the canonical short compact curl seen in the approved `000`/standard frames: bend it sideways and slightly downward over the head, with green clearance above it. Never use a tall vertical stalk. Apply the forelock change continuously across the full coherent row, especially `292.5`, `315`, and `337.5`.

DIRECTION TARGETS — use these to shape the coherent row, not as pixel-level landmark gates:

1. `180`: vertical DOWN; no horizontal requirement.
2. `202.5`: horizontal SCREEN-LEFT and vertical DOWN.
3. `225`: horizontal SCREEN-LEFT and vertical DOWN.
4. `247.5`: horizontal SCREEN-LEFT and vertical DOWN.
5. `270`: horizontal SCREEN-LEFT; no vertical requirement.
6. `292.5`: horizontal SCREEN-LEFT and vertical UP.
7. `315`: horizontal SCREEN-LEFT and vertical UP.
8. `337.5`: horizontal SCREEN-LEFT and vertical UP.

Cardinals must be unmistakable. Intermediate poses should broadly occupy the intended quadrant and advance naturally through the ordered loop. Minor pupil, nose, eyelid, or aiming-feature deviations are acceptable when the overall direction, continuity, identity, and motion remain coherent. Do not deform the character merely to make every intermediate axis independently obvious.

HARD LAYOUT AND CONTINUITY CONTRACT — DETERMINISTIC REGISTRATION: draw exactly eight separated pose groups in left-to-right direction order. Keep enough chroma-only space between neighboring poses that each complete pose can be detected without cutting through foreground. Approximate the guide's equal spacing, but do not distort a pose merely to hit an exact source-canvas coordinate; deterministic assembly will crop the eight ordered groups, then apply one shared scale and baseline.

Use the same body height, head size, baseline, and planted-body position across the generated family. Never overlap neighboring poses, merge two poses into one connected group, crop foreground at the outer canvas edge, or resize one pose independently.

Keep the feet, base, or lower torso planted at the same coordinates across all eight frames. Express direction through the eyes, face, head, upper body, and physically appropriate prop movement, not by moving, rotating, or rescaling the entire sprite.

ROW-BOUNDARY LOCK: 180 must continue directly from row 9's 157.5, matching its body size, baseline, planted anchor, expression, and construction. 337.5 must be one even 22.5-degree step before 000: nearly up-facing while remaining on the overall left-hand arc. Do not distort pupils, nose, or body geometry merely to exaggerate the subtle horizontal component.

PRE-RETURN CHECK: reject this result if it does not contain eight separated pose groups in the required order; neighboring poses overlap; foreground is cropped at the outer canvas edge; any frame changes sprite scale, body or head size, baseline, or planted-body position; the row visibly reverses into the wrong half of the loop; or 180 does not continue from 157.5 or 337.5 does not flow evenly into 000. Minor intermediate pupil or nose deviations are not rejection reasons. Exact cell cropping, resizing, and recentering happen deterministically after generation.

Use a flat pure green #00FF00 background. One complete unclipped pose per invisible slot. No whole-sprite rotation, replacement eyes, labels, guide marks, shadows, glows, scenery, detached effects, or #00FF00 colors in the pet.
