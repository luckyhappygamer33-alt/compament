# Compament

Compament is a desktop graphics editor combining raster and vector editing, built with a custom Canvas 2D rendering engine and packaged with Tauri.

## Features

- Multiple editors with independent artboards
- Layer management with live layer previews
- Vector shapes, raster painting and image elements
- Element selection, dragging, resizing and rotation
- Pixel selection, extraction and element rasterization
- Automatic property discovery and multi-selection editing
- Quick property editing and specialized property widgets
- Viewport panning, zooming and automatic artboard fitting
- Live rendering FPS indicator

## Architecture

- **Rendering:** Event-driven rendering pipeline, specialized renderers, offscreen raster buffers and revision-based composite caching.
- **State management:** Centralized editor data with domain-specific Zustand stores and operations.
- **Tool system:** Unified tool interface, centralized input handling and independent viewport management.
- **Property system:** Recursive property discovery, dynamic UI generation and mixed-value resolution across selected elements.
- **UI:** Modular React components with dedicated stylesheets and separation of rendering logic from React lifecycle management.

## Technology Stack

- Tauri
- React
- TypeScript
- Zustand
- Vite
- Canvas 2D and OffscreenCanvas APIs
- CSS

## Getting Started

Install dependencies:

    npm install

Run the application in development mode:

    npx tauri dev

Build the desktop application:

    npx tauri build --no-bundle

## Development Status

Compament is under active development, with a focus on modular architecture, rendering efficiency and extensible graphics editing functionality.
