# Svitliachok

A React Native mobile application for navigating Kyiv safely during power outages, choosing illuminated paths.

## Screenshots

| Inspect | Safe Paths | Save Locations |
| :---: | :---: | :---: |
| ![Screen 1](res/inspect.png) | ![Screen 2](res/route.png) | ![Screen 3](res/save.jpeg) |

## Features

- **Safe Routing**: Calculates illuminated walking routes using blackouts and street lamp data.
- **Inspect Mode**: Tap anywhere on the map to see real-time blackout status.
- **Saved Locations**: Add, label, and manage home, school, business, and other custom spots.
- **Theme Support**: Adaptive styling for both light and dark modes.
- **Live Power Status**: Nearby buildings are highlighted by their current electricity status.


## Dependencies

- **Outages data:** [DTEK-Parser](https://github.com/Make-Kyiv-Great-Again/DTEK-Parser)
- **Navigation algorithm:** [svitliachok-backend](https://github.com/Make-Kyiv-Great-Again/svitliachok-backend)