# PeterHiroshi Orca Plugin Catalog

Official custom Orca plugin marketplace for [`peterhiroshi-hub`](https://github.com/peterhiroshi-hub) plugins, providing instant release availability and one-click upgrades inside Orca Desktop's **Plugins** page (with zero wait for hourly community indexing).

## Add This Marketplace to Orca

### Option A — Orca Desktop UI
1. Open **Orca → Settings → Plugins → Add marketplace**.
2. Enter:
   - **URL**: `https://github.com/peterhiroshi-hub/orca-catalog.git`
   - **Ref**: `main`
3. Approve the marketplace once. All listed plugins now appear natively in Orca's **Plugins** page with one-click install and update support.

### Option B — Orca CLI
```bash
orca plugin catalog add peterhiroshi-hub/orca-catalog
# Re-run with the printed --approve <fingerprint> once to trust this catalog
```

Once installed from this catalog, routine version updates from the same repository that do not add new permissions upgrade directly with **one click in Orca's Plugins page** (or `orca plugin update --all`) without needing re-approval.

## Included Plugins

| Plugin ID | Latest Version | Description |
| :--- | :--- | :--- |
| `peterhiroshi-hub.cyber-hq-radar` | `0.6.9` | All-in-one Cyberpunk x Matrix x Gundam/EVA MAGI Central Command OS dashboard for Orca: toggleable [H] MAGI Consensus Triad, AT-Field hexagonal radar, NERV Pattern Amber hazard chevrons, target-lock reticles, flicker-free Synchro oscilloscope, one-click [F] AUTO adaptive screen resolution (65%-180%), strict 1-column zero-occlusion layout, multi-modal UI zoom (0.50x-2.00x), [D] FIT SCREEN / SCROLL 1:1, smart worker folding, Matrix digital rain, flat Squad drag-and-drop, DEFCON Readiness HUD, Ops Feed, Alert Desk, Needs You Inspector, multi-host gauges, wallboard, and deterministic zero-stutter WebCodecs CFR MP4 1080p cinema export. |

## Publishing a New Plugin Release to This Catalog

After tagging and pushing a new release in a plugin repository:

```bash
node scripts/sync-plugin.mjs /path/to/plugin-repo --ref vX.Y.Z
git add orca-catalog.json assets/
git commit -m "chore(catalog): publish <plugin>@vX.Y.Z"
git push origin main
```

## License

MIT
