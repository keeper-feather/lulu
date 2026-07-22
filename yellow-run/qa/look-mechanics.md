# VIP Lulu look mechanics

The yellow VIP Lulu is a compact, round owl-like creature. Keep the lower body, tiny orange feet, belly baseline, overall scale, thick brown outline, forehead markings, curled orange forelock, side feather tufts, and large physical eyes consistent with the approved standard contact sheet.

Direction must be communicated primarily through the two large physical eye surfaces and their brown pupils, with a small matching change in the beak, brow/upper face plane, head corners, and curled forelock. The eyes lead the motion; the forelock and side feather tufts follow subtly. The body may show only a very small yaw or pitch cue. Never rotate, skew, or lean the entire sprite to imitate gaze.

Keep both feet and the lower body anchored to the same baseline in every direction. Preserve the same body width, height, eye size, face construction, markings, and visual weight. Do not add replacement eyes, detached effects, shadows, labels, arrows, or props.

Cardinal semantics:

- `000 up`: face remains broadly frontal; pupils and eye surfaces aim clearly toward the top edge, with a slight upward head/forelock response.
- `090 screen-right`: use the approved natural three-quarter screen-right pose family. Both physical eye surfaces, pupils, beak tip, head plane, and upper torso turn clearly toward the viewer's right; the left side/tuft becomes more visible and the far contour compresses naturally. Keep both feet and lower-body baseline planted, and never reveal the back.
- `180 down`: feet and lower belly remain planted and level while the head, upper face plane, large physical eyes, and beak pitch naturally toward the bottom edge. This down-pose family may use a visibly stronger head/upper-face pitch than the other cardinals so `112.5`, `135`, and `157.5` can approach it continuously, but the lower body must not rotate or leave its baseline.
- `270 screen-left`: use the approved natural three-quarter screen-left pose family, the semantic inverse of `090`. Keep both feet and the lower-body baseline planted, and never reveal the back.

Intermediate directions must form a smooth clockwise loop using the same physical mechanism. Neighboring frames should differ only slightly, and `337.5` must connect smoothly back to `000`.
