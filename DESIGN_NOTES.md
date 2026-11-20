# Design and asset status

The ZIP exports and user-supplied room/clue PNGs were inspected first. After the user signed into Figma, the original success, failure, evidence collection, kitchen notebook, unfinished note, folded paper, and closed notebook assets were downloaded through Figma's image/export controls. Original source PNGs remain in Downloads; optimized WebP assets are in public/assets. References are stored in design-reference.

The implementation follows the user's eight-clue, four-room brief. Some Figma concept images show six clues, a Library room, and nine evidence slots; those concept details do not override the requested story, room set, or discovered-only evidence collection. The final theory contains exactly two questions as requested.

## Remaining visual limits

- The supplied will PNG intentionally blurs text around the readable excerpt. This is preserved instead of fabricating the hidden text.
- No isolated statue or clean background behind it was present among the supplied exports or inspected top-level image assets. The lift uses a clipped portion of the original corridor image with a background patch. A layered statue/clean room export would improve fidelity.
- The original closed and open cabinet images use slightly different framing. The drawer sequence reveals the supplied open scene, then brings the original folded paper forward and unfolds it to the will. Individual drawer frames were not supplied.
- The telephone log is used as the hidden corridor record and the visitors book as the visible corridor book, consistent with the two supplied readable corridor records. The source does not provide an explicit hidden-notebook object-to-image annotation.
- Result and evidence collection layouts are responsive implementations of the Figma concept images. Counts, buttons, text, and evidence cards are live elements. Their backgrounds use cropped original artwork, not full screenshot pages with baked controls or inaccurate evidence counts.
- Arthur's letter close-up is extracted from the original Figma evidence collection concept because no separate full-resolution letter image was found. The approved letter text remains readable as live text in its overlay.

The application is locally playable with real Firebase emulators. Live authentication, saved progress, and callable verdicts require a production Firebase project and deployment; no project was supplied or created. The user explicitly authorized private frontend publication on November 21, 2026. A production Firebase project is still required for live accounts and cloud gameplay.
