# Bottle Badger — Asset Pack v2 (23 items)

Built from River Rail Relics eBay cover photos. Backgrounds removed with rembg (isnet-general-use), stray specks dropped, and each sprite tightly cropped to its alpha bounding box plus ~3 px padding. Sprites are transparent PNGs, max dimension 1024 px, aspect ratio preserved.

v2 adds 13 new items (Batch 2) to the original 10, for 23 total, and adds four eligibility flags to every item.

## Files
- `collectibles.json` — catalog (schemaVersion 1.0), 23 items
- `images/<id>.png` — one transparent sprite per collectible (23 files)
- `shelf-preview.png` — the original 10 sprites on a shelf at one shared pixels-per-inch ratio
- `shelf-preview-batch2.png` — the 13 new Batch 2 sprites on a shelf at one shared pixels-per-inch ratio

## collectibles.json
Top level: `schemaVersion`, `rarityScale`, `items[]`.

Each item has: `id`, `name`, `category`, `manufacturer`, `color`, `height` (inches), `width` (inches), `dimensionsEstimated`, `dateRange`, `origin`, `rarity` (integer 1–10), `mintValue` (USD), `image` (file name inside `images/`), `discoveryLocations`, plus the four new flags:

| Field | Meaning |
|---|---|
| `hasOriginalLabel` | `true` if the item still carries an original paper/foil label (e.g. Bunte Diana candy jar, Kickbusch Vanity catsup). Painted/stenciled stoneware lettering and embossing do not count. |
| `digEligible` | `true` if the item can turn up in a dig (privy, dump, buried site). Always `false` when `hasOriginalLabel` is `true`, because paper labels don't survive underground. Also `false` for fragile vanity/art-glass pieces with stoppers or delicate glass domes (perfumes, Eclipse inkwell). |
| `diveEligible` | `true` if the item can turn up in a river/lake dive. Same rules as `digEligible`: `false` for labeled items and for fragile stoppered vanity bottles or domed/brass-collared inkwells. |
| `dryEligible` | `true` for every item — attics, barns, basements, estates, antique shops, auctions. |

Game use: when spawning a find, filter `items` by the flag that matches the find type, e.g. `items.filter(i => i.digEligible)` for a dig site, `i.diveEligible` for a dive, `i.dryEligible` for a dry find. `discoveryLocations` can still be used for finer flavor within those.

Rarity scale: 1–2 Common, 3–4 Uncommon, 5–6 Scarce, 7–8 Rare, 9 Very Rare, 10 Grail.

## Display scaling
Ignore the sprite's pixel size when sizing it on screen. Pick one pixels-per-inch value for the whole display, then:

    displayHeight = height * pixelsPerInch
    displayWidth  = width  * pixelsPerInch

`width` is already `height × (sprite pixel width / sprite pixel height)`, so drawing at those two sizes keeps the photo's proportions and never distorts the item. Because every sprite is tightly cropped, the sprite fills its display box edge to edge.

## Dimensions
Only the French Art Deco perfume bottle (6.0") uses a height Dustin gave. Every other height is an estimate (`dimensionsEstimated: true`) based on typical sizes for the form (the petticoat insulators use the published CD 162 height of 3 7/8"), and the Nailsea bottle was cross-checked against the quarter in its scale photo. Replace estimates with measured inches when available; widths will need recomputing from the sprite aspect ratio if a height changes.

- `climbEligible` (boolean): `true` only for `Insulator` collectibles (telegraph/utility pole climbs); `false` for all bottles, flasks, jars, inkwells, perfumes, demijohns, and stoneware.
