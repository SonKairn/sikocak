# Gutta Studio — Product Direction

## Product shift

Gutta Moments is moving from a catalog of standalone HTML greeting files toward an asset-based, scene-driven interactive gift editor. Existing HTML templates remain supported for backward compatibility and already-published gifts. New templates should be authored as structured scene documents and rendered by a shared player.

## Product surfaces

- **Gutta Workspace**: business dashboard and administration.
- **Gutta Studio**: visual editor for arranging assets, text, photos, audio, and interactions.
- **Gutta Experience**: recipient-facing interactive player that runs the published scene sequence.

## Dashboard navigation

Desktop uses a persistent sidebar and separate routes. Mobile uses a fixed bottom navigation with safe-area padding: Home, Orders, Templates, Assets, and More. The More drawer contains secondary administration pages. Avoid a single long dashboard page containing every management feature.

## Scene document model (proposed v1)

A template is a manifest with ordered scenes. Each scene contains a canvas size, background, layers, transitions, and interaction definitions. Layers reference reusable media assets by stable asset ID rather than embedding binary files in JSON.

Example conceptual shape:

```json
{
  "schemaVersion": 1,
  "templateId": "sunflower-bouquet",
  "canvas": { "width": 1080, "height": 1920 },
  "scenes": [
    {
      "id": "opening",
      "title": "The Arrival",
      "layers": [
        { "id": "paper", "type": "image", "assetId": "paper-ivory", "locked": true },
        { "id": "bouquet", "type": "image", "assetId": "sunflower-bouquet", "editable": true },
        { "id": "recipient", "type": "text", "binding": "recipientName", "editable": true }
      ],
      "transition": { "type": "curtain-reveal", "duration": 900 },
      "interactions": [{ "trigger": "tap", "target": "ribbon", "action": "reveal-next" }]
    }
  ]
}
```

## Editor requirements

1. Canvas with selectable layers, drag, resize, rotate, alignment guides, and zoom.
2. Layer panel with reorder, hide, lock, and duplicate.
3. Asset browser with categories, search, upload, and favorites.
4. Text editing with font, size, color, alignment, and line spacing.
5. Photo frames with replace/crop/fit controls.
6. Scene storyboard with add, duplicate, reorder, and preview.
7. Animation presets and interaction presets, with advanced controls hidden by default.
8. Undo/redo and autosave with visible save status.
9. Mobile editor fallback: simplified controls and a full-screen canvas; desktop remains the primary authoring experience.
10. Template-defined locked layers and editable slots to protect the story composition.

## Asset library

Store media binaries in Cloudinary. Store metadata in the application database: ID, owner/scope, category, tags, dimensions, MIME type, Cloudinary public ID, URL, license/source, and timestamps. Use transparent PNG/WebP for raster decorations, SVG only after sanitization, AVIF/WebP for photographic backgrounds, and WOFF2 for fonts. Preserve high-resolution originals and serve responsive optimized variants.

Never trust uploaded SVG, HTML, or media metadata. Validate MIME and file signatures, impose file-size limits, sanitize SVG, and keep private customer uploads scoped to their owner/order.

## Rendering and animation

- React Konva is the proposed canvas editing layer for draggable visual objects.
- Motion handles editor UI transitions and micro-interactions.
- GSAP handles the recipient player's choreographed scene timelines.
- Lenis is limited to long marketing pages; do not apply it to the editor canvas, dialogs, or internal scroll regions.
- Do not let Motion and GSAP animate the same transform/opacity properties on the same element.
- Respect `prefers-reduced-motion`, pause offscreen scenes, and avoid continuous animation when idle.

## Persistence and commerce

Drafts save a versioned scene document. Checkout creates an immutable snapshot of the selected template version plus the customer's edits and uploaded media references. Payment approval publishes that snapshot under a private, unguessable greeting token. Updating a master template must never mutate already-purchased snapshots.

## Migration strategy

- Keep the current Firebase-backed order system and existing HTML greeting routes operational during the transition.
- Do not migrate to PostgreSQL/Prisma until a separate migration plan, schema, and data verification are approved. The README's PostgreSQL/Prisma target and the currently implemented Firestore store are not interchangeable.
- Build the new scene engine alongside the existing HTML template runtime. New scene templates use the shared player; legacy templates continue to render in the existing isolated HTML runtime.

## Delivery sequence

1. Separate admin routes and responsive navigation.
2. Asset metadata and library management.
3. Scene schema validation and template manifest editor.
4. Canvas editing with layers and undo/redo.
5. Storyboard and preview player.
6. Animation/interaction presets.
7. Draft persistence, checkout snapshot, and publish integration.
8. Mobile QA, performance, privacy, and accessibility.
