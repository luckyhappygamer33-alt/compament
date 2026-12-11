# Compament CSS architecture
This document defines the CSS architecture and styling conventions used in Compament. Follow it when creating, editing, or refactoring styles.

## File ownership
| File | Responsibility |
| --- | --- |
| `src/index.css` | Global design tokens, reset, global defaults, shared UI classes, and utilities. Import once in `main.tsx`. |
| `src/App.css` | Application shell and workspace layout (`.app`, `.app-body`). Import in `App.tsx`. |
| `src/components/<Component>/<Component>.css` | Appearance, internal layout, states, and responsive behavior owned by that component. Import from its TSX module. |

Keep styles for nested components beside their implementation where appropriate. Use native CSS; do not introduce a styling framework or additional global stylesheets without a concrete need.

## Structure of index.css
Keep these sections in order, separated by short section comments.

1. **Design tokens:** `:root` custom properties for shared colors, typography, spacing, radii, shadows and layout values where appropriate. Prefer semantic names such as `--color-bg-panel`, `--color-text-muted`, and `--color-accent`. Reuse existing tokens before creating new ones. A unique component-specific value may remain local.
2. **Reset:** minimal normalization of browser defaults (e.g. box sizing and body margin). Do not remove focus indicators or native control behavior indiscriminately.
3. **Global defaults:** application-wide typography, foreground/background colors and other intentional HTML element defaults.
4. **Shared UI styles:** reusable classes for consistent UI patterns, e.g. `.icon-button` if multiple components genuinely share that pattern. Apply explicitly in JSX; never target component-specific selectors here.
5. **Utilities:** small opt-in classes with a narrow purpose, e.g. `.text-truncate`. Add only when useful across components; do not build a utility framework.

Illustrative examples (not a replacement for the existing stylesheet):

```css
/* Design tokens */
:root {
  --color-accent: #aecd3e;
  --radius-sm: 4px;
}

/* Reset */
*, *::before, *::after {
  box-sizing: border-box;
}
body {
  margin: 0;
}

/* Global defaults */
body {
  background: var(--color-bg);
  color: var(--color-text);
}

/* Shared UI styles */
.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
}

/* Utilities */
.text-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

## Component rules
- One owner for each styling responsibility. Keep component-specific selectors in the owning component's CSS file, not `index.css` or a global theme override.
- Use component-specific class names or a component root selector to avoid collisions. Ordinary CSS imports are global, not automatically scoped.
- Use shared tokens for shared design decisions. Keep unique sizes and implementation details local rather than promoting every literal to a global variable.
- Use shared UI classes explicitly in JSX. Do not copy their declarations or make another component depend on a private selector.
- Keep hover, focus-visible, active, selected and disabled states with the styles they belong to. Preserve keyboard accessibility.
- Avoid unnecessary specificity, `!important`, duplicate rules and overrides that depend on import order. Use contextual selectors only when the context is genuinely required.
- Preserve the distinction between application chrome and document/artboard content. Do not replace user-controlled artwork colors or canvas rendering values with UI theme tokens.

## Agent checklist
Before adding or editing a style, identify its owner, inspect existing selectors/tokens, and change the existing definition when possible. Keep changes scoped to the task. For a structural refactor, preserve appearance and behavior unless the task explicitly requests a redesign. Report unresolved cascade conflicts and any validation that could not be performed.
