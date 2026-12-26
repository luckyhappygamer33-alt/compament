# Compament — Interactive Documentation Specification

## 1. Purpose

The documentation provides an interactive, source-linked representation of Compament's application architecture, internal systems, entities and significant execution paths.

Its primary purpose is to reduce the cognitive effort required to understand the application, its implementation and the relationships between its subsystems.

The documentation must serve as:

- An overview of the entire application.
- A hierarchical representation of individual systems and subsystems.
- A reference for source code entities and their responsibilities.
- A visual explanation of internal execution paths and state transformations.
- A navigation mechanism connecting logical architecture to physical source code.

The documentation must remain technically accurate, visually consistent, lightweight and maintainable.

The existing V6 documentation for Compament 0.1.0 establishes the reference design.

## 2. Technical requirements

The documentation must be implemented as a standalone HTML application using:

- HTML for semantic structure.
- CSS for styling, layout and responsive behavior.
- Vanilla JavaScript for interactivity and navigation.
- SVG and CSS for diagrams, arrows and visual relationships.
- Embedded structured data for source files, architectural entities, subsystem relationships and execution paths.

The generated documentation must:

- Be contained within a standalone `index.html` file.
- Work entirely offline.
- Require no installation, server or build environment to view.
- Have no external runtime dependencies.
- Use no external fonts, stylesheets or JavaScript libraries.
- Contain the original source code corresponding to the documented application version.

The documentation should reside in the `docs/` directory at the repository root, independently of the application source.

Documentation-specific functionality must never be introduced into the original application source.

### 2.1. Scope restrictions

Do not implement:

- Live application simulations.
- Application runtime adapters.
- Execution instrumentation.
- Recorded execution playback.
- Simulated React components.
- Debugging environments.
- Independently reimplemented application logic.

Interactivity must primarily support navigation, architectural exploration, conditional path inspection and source code inspection.

## 3. Versioning and source integrity

Every generated documentation version must correspond to a specific application source snapshot.

The application version must be obtained from the `version` property in `src-tauri/tauri.conf.json`, or explicitly supplied by the application author when the configuration file is unavailable.

The application version must appear in:

- The HTML document title.
- The main header.
- The subsystem navigation sidebar.
- The overview of each documentation page.
- The documentation footer.

The application version and documentation revision are separate identifiers.

For example, Compament 0.1.0 may have documentation revisions V1 through V6 without the application version changing.

The footer must identify:

- Application version.
- Source snapshot date, when known.
- Documented source scope.
- Relevant limitations or excluded source directories.

Never claim that unavailable source files have been documented.

## 4. General visual design

The documentation uses a dark, desaturated green visual theme with restrained lime-green accents.

The visual style should resemble a lightweight architectural inspection environment rather than a marketing website or analytics dashboard.

### 4.1. Design principles

- Prioritize information hierarchy and readability.
- Use whitespace to separate logical structures.
- Prefer plain-text explanations over information cards.
- Use borders to communicate actual structural relationships.
- Use color to communicate selection, conditions, changes and semantic differences.
- Avoid decorative gradients, excessive shadows and unnecessary visual effects.
- Avoid decorative badges, keywords, statistics and redundant metadata.
- Avoid enclosing every section or paragraph within a bordered container.
- Preserve consistent alignment, spacing and typography throughout the documentation.

Cards and bordered containers are appropriate primarily for diagram nodes, state values and interactive controls.

## 5. Color palette

The following colors establish the primary design system.

### 5.1. Global color variables

- `--bg: #111513` — primary background.
- `--panel: #1a211e` — secondary surfaces.
- `--line: #35443b` — borders, separators and structural lines.
- `--ink: #e7eee8` — primary text.
- `--muted: #a1b0a5` — secondary text.
- `--accent: #bbd77a` — primary interactive accent.
- `--blue: #8ebde2` — technical identifiers and TypeScript file indicators.
- `--amber: #e3b57c` — numeric values and conditional information.
- `--color-accent-ring: #53633c` — subdued accent borders.
- `--color-hover: #273128` — hover surfaces.

Use CSS custom properties for shared colors wherever possible.

### 5.2. Workspace colors

- Header: `#111513`.
- Subsystem sidebar: `#151c18`.
- File explorer: `#151c18`.
- Source panel: `#121916`.
- Source code background: `#111815`.
- Input and button backgrounds: `#121916`.
- Resize handles: `#202b23`.
- Subtle section separators: `#29352e`.

### 5.3. Interactive states

- Active navigation item: accent text, accent left border and `#bbd77a10` background.
- Hovered navigation item: `#bbd77a0b`.
- Selected architecture entity: accent text and `#bbd77a0e` background.
- Selected entity reference: `#bbd77a16`.
- Selected execution node outline: `#b5cf65`.
- Selected source lines: `#bbd77a1c` background with an accent-colored left border.
- Selected file: accent text, accent left border and `#bbd77a15` background.
- Disabled controls: approximately 42% opacity.

### 5.4. Execution diagram colors

Standard action nodes:

- Background: `#1a231d`.
- Border: `#435749`.
- Title: `#dce7dc`.
- Description: `#b1c0b1`.
- Source reference: `#a6bc91`.
- Hover background: `#263429`.

Decision nodes:

- Background: `#30291d`.
- Border: `#947448`.
- Title: `#ecc895`.
- Source reference: `#d0b58a`.

Trigger nodes:

- Background: `#bbd77a0b`.
- Border: `#62784a`.
- Title: primary accent.

Result nodes:

- Background: `#19261e`.
- Border: `#506351`.
- Title: `#d1e0cf`.

Connections:

- Arrow color: `#8ba182`.
- Branch connector color: `#607455`.
- Conditional branch labels: `#e1c18e`.
- Selected branch labels: primary accent.
- Unselected branches: approximately 30% opacity.

### 5.5. Internal state comparison colors

- Value background: `#131a16`.
- Value border: `#29382e`.
- Start-state values: `#d4dfd5`.
- Changed resulting values: primary accent.
- Changed-value background: `#bbd77a08`.
- Changed-value border: `#52683d`.
- Unchanged resulting values: muted text.

Color must distinguish changed and unchanged values without implying that every resulting state represents a successful operation.

### 5.6. Source syntax highlighting

- Keywords: `#c1a8e7`.
- Strings: `#bbd77a`.
- Numbers: `#e3b57c`.
- Comments: `#7d9183`.
- Line numbers: `#718379`.
- Default source text: primary text.
- CSS file indicators: `#d2a7e7`.

## 6. Typography

Use system fonts exclusively.

### 6.1. General text

Font family: `system-ui, sans-serif`.

- Default body text: 13px.
- Default line height: 1.6.
- Main subsystem heading: `clamp(28px, 3vw, 39px)`.
- Main heading line height: 1.15.
- Main heading letter spacing: -0.04em.
- Section headings: 22px.
- Section heading letter spacing: -0.025em.
- Subheadings: 14px.
- Overview description: 14px.
- Secondary descriptions: 12–13px.
- Captions and supporting metadata: 10–11px.

### 6.2. Technical text

Font family: `ui-monospace, SFMono-Regular, Consolas, monospace`.

Use monospace fonts for:

- Source code.
- Function names.
- Class names.
- Technical identifiers.
- File paths.
- Variable names.
- State values.
- Function signatures.
- Source line references.

Source code should use a font size of 12px and a line height of approximately 1.7.

Internal state values should use an 11px monospace font with a line height of 1.6.

## 7. Spacing and sizing

Use spacing to separate architectural levels and information groups.

Reference measurements:

- Desktop header height: 56px.
- Main documentation padding: `25px clamp(15px, 2vw, 34px) 65px`.
- Maximum documentation content width: 1020px.
- Major section spacing: 36px.
- Section heading top padding: 22px.
- Architecture hierarchy indentation: approximately 17–22px.
- Vertical separation between hierarchy branches: approximately 19–24px.
- Execution path spacing: 25px.
- Standard execution node padding: 11px 13px.
- State value padding: 8px.
- State comparison column gap: 10px.
- Standard control border radius: 5px.
- Execution node border radius: 6px.
- State value border radius: 4px.
- Trigger and result node border radius: 20px.
- Panel resize handles: 5px wide.

Avoid compressing multiple architectural hierarchy levels into visually indistinguishable groups.

## 8. Workspace architecture

The desktop documentation workspace consists of a persistent header and four horizontally arranged panels.

Their order must be:

1. APPLICATION / SUBSYSTEMS navigation.
2. Main documentation.
3. Source code.
4. File explorer.

The panels must be independently scrollable where appropriate.

The subsystem navigation, source code and file explorer panels must be independently collapsible.

The main documentation panel must occupy the remaining available space.

### 8.1. Default panel dimensions

- Subsystem navigation: 205px.
- Main documentation: flexible, with a preferred minimum of 320px.
- Source code: 520px, constrained by available viewport space.
- File explorer: 235px.
- Resize handles: 5px.

Reference resize ranges:

- Subsystem navigation: 150–340px.
- Source code: 245–900px.
- File explorer: 160–430px.

All resize handles must support pointer dragging and keyboard interaction.

The main documentation panel must resize automatically when other panels collapse or expand.

### 8.2. Default visibility

On sufficiently wide desktop screens:

- Subsystem navigation: visible.
- Main documentation: visible.
- Source code: visible.
- File explorer: collapsed.

Explicit source inspection must automatically reveal the source panel if it is collapsed.

The file explorer should preserve its visibility state while synchronizing its selected file.

### 8.3. Responsive behavior

Reduce panel widths progressively at smaller viewport sizes.

Reference responsive widths:

- Below 1450px: navigation 185px, source 445px, explorer 205px.
- Below 1150px: navigation 160px, source 365px, explorer 180px.
- At or below 1000px: switch to a vertically arranged workspace and initially collapse the source panel.

When horizontal space is insufficient:

- Stack entity information vertically.
- Stack architectural relationships vertically.
- Stack execution diagram branches vertically.
- Allow technical identifiers and file paths to wrap.
- Preserve source code indentation using horizontal scrolling.

Responsive layouts must not truncate functionality.

## 9. Header

The header must remain accessible while navigating the documentation.

It contains, from left to right:

- Navigation toggle.
- COMPAMENT title.
- Architecture documentation label.
- Application version.
- Section navigation dropdown.
- Source panel toggle.
- File explorer toggle.

Clicking COMPAMENT must navigate to the application-level documentation.

The section dropdown must contain:

- Overview.
- Architecture.
- Entities.
- Key execution paths.
- Implementation notes.

Selecting a section must scroll to that section within the current documentation page.

It must not replace the main documentation panel with a separate view.

## 10. APPLICATION / SUBSYSTEMS panel

The left sidebar provides logical architectural navigation.

It must contain:

- APPLICATION / SUBSYSTEMS heading.
- Subsystem search input.
- Expandable category groups.
- Clickable subsystem entries.
- Current application version.

The navigation must organize subsystems by responsibility rather than physical directory structure.

The active subsystem must be visually distinguished using the accent color, subtle background highlighting and a left border.

Search must match relevant subsystem names, descriptions and associated file paths.

### 10.1. Reference category structure

The following hierarchy represents Compament 0.1.0.

**Start here**

- Application

**State management**

- Data model
- Editor lifecycle
- Layer management
- Elements and selection

**Canvas and input**

- Canvas lifecycle
- Input routing and tools
- Viewport transforms

**Rendering**

- Rendering pipeline
- Layer composition and caching
- Element rendering
- Interaction overlays
- FPS and idle cycle
- Live layer previews

**Raster operations**

- Raster buffer registry
- Painting, extraction and baking

**Tools**

- Shape creation
- Selection and transforms

**Properties**

- Automatic properties
- SelectionDraftStore
- Property widgets

**Interface**

- UI composition and scrolling

### 10.2. Category evolution

The category structure must evolve with the application architecture.

Do not preserve obsolete subsystems merely because they existed in previous documentation.

Introduce new subsystems when the source introduces independently meaningful architectural responsibilities.

A subsystem boundary must be determined by:

- Responsibility.
- State ownership.
- Encapsulation.
- Public interface.
- Interaction with other subsystems.

The number of files or lines of code must not determine subsystem boundaries.

A single file can represent a complete subsystem. A complex subsystem may consist of several files and other subsystems.

## 11. Main documentation panel

The main panel must be a continuous, vertically scrollable document.

Do not implement separate tabs or mutually exclusive views for documentation sections.

Every subsystem page must contain the following sections in this order.

### 11.1. Overview

The overview contains:

- Architectural category path.
- Subsystem title.
- Application version.
- Concise plain-text description.
- Section navigation buttons.

The description must explain:

- What the subsystem is.
- What responsibility it owns.
- What problem it solves.
- Where it belongs in the application architecture.

Avoid unnecessary keywords, information cards and repetitive summaries.

The application-level overview may additionally include a visual map of major systems.

### 11.2. Architecture

The architecture section provides an expandable hierarchical representation of the subsystem.

Reference hierarchy:

- Compament
  - Architectural category
    - Subsystem
      - Source file
        - Declaration
          - Members

Use indentation, expandable branches, connective lines and sufficient vertical spacing to communicate hierarchy.

Each file must provide an Inspect complete file action.

Declarations and members must be clickable and connected to their corresponding source ranges.

Interfaces, classes, functions, types, constants and members may appear within the architecture hierarchy.

### 11.3. Connected subsystems

The architecture section must include a Connected subsystems representation.

The currently documented subsystem is positioned as the central architectural entity.

Connected subsystems are displayed as linked entities with explicit relationship descriptions.

Relationship descriptions must identify the actual nature of the connection.

Examples:

- Owns state for.
- Reads from.
- Calls.
- Modifies.
- Subscribes to.
- Notifies.
- Delegates rendering to.
- Provides geometry calculations for.
- Defines data structures for.

Clicking a connected subsystem must navigate to its documentation page.

The application-level architecture must additionally expose the complete category hierarchy.

### 11.4. Entities

The Entities section provides a detailed reference for declarations belonging to the subsystem.

Organize entities by their original source files.

Each file group must be expandable and contain:

- File name.
- Original file path.
- Declaration count.
- Inspect source action.
- Extracted declarations.
- Declaration kinds.
- Function or entity signatures.
- Source line ranges.
- Module dependencies.

Where appropriate, include concise descriptions of important entity responsibilities.

Declarations should be extracted programmatically wherever possible.

Each entity must link to the corresponding original source range.

The architecture and entity sections may reference complete declarations, including type-only declarations.

### 11.5. Key execution paths

Every subsystem must contain a Key execution paths section.

This section documents important behavioral flows through interactive, source-linked control flow diagrams.

Typically include two to four significant execution paths per subsystem.

The number is a guideline rather than a mandatory quota.

Select paths based on architectural importance, not the number of available functions.

Each path should explain a meaningful internal transformation, operation, lifecycle event or interaction between subsystems.

### 11.6. Implementation notes

Include this section only when meaningful additional information exists.

Appropriate content includes:

- Architectural constraints.
- Important implementation decisions.
- Non-obvious behavior.
- Known limitations.
- Edge cases.
- State ownership considerations.

Do not repeat information already explained in other sections.

## 12. Execution path structure

Every execution path must define five logical parts:

1. Preconditions.
2. Start state.
3. Trigger.
4. Execution path.
5. Resulting state.

The path must explain how the source transforms its defined start state into its resulting state.

An execution path must not be merely a collection of function names.

### 12.1. Preconditions

Define the internal conditions necessary for the documented scenario.

Examples:

- An active editor exists.
- A layer is editable.
- A target element exists.
- A raster buffer has been created.
- A renderer has an outstanding animation-frame request.
- A cached composite corresponds to a particular revision.

Preconditions must match actual application requirements.

### 12.2. Start and resulting states

Every execution scenario must contain paired internal-state values.

Display start and resulting states side by side.

Each compared entity must have:

- Entity name or expression.
- Start value.
- Resulting value.

Both states must describe exactly the same set of internal entities.

Use concrete, illustrative values wherever possible.

Valid state entities include:

- Persistent store properties.
- Object properties.
- Local variables.
- Function arguments.
- Function return values.
- Derived values.
- Arrays, Maps and objects.
- Object references.
- Resource instances.
- Subscription registrations.
- Animation-frame identifiers.
- Canvas pixel data.
- Cache revisions.
- Boolean conditions.

Do not invent application variables or structures that do not exist in the source.

Conceptual labels for return values, object references or resource identities are permitted when clearly identified as such.

### 12.3. State consistency

Distinguish between:

- Persistent state.
- Temporary execution values.
- Derived values.
- Resource state.
- Object identity.

Use `not evaluated`, `not derived` or equivalent descriptions when a value does not exist until the documented operation executes.

Do not represent a temporary value as a persistent application property.

Document unchanged values when they clarify important invariants.

For example, changing element selection may modify selection IDs while preserving the original element objects and geometry.

No-op scenarios are valid execution paths and must describe the preserved state accurately.

Resulting states must identify the relevant completion boundary, particularly when subsequent operations occur asynchronously.

### 12.4. Exclusion of observable states

Do not include user-facing observable states in state comparisons.

Do not describe states using expressions such as:

- USER sees a rectangle.
- USER sees a selected row.
- USER wants an element to move.

The state comparison must exclusively describe internal application entities and values.

The overview and trigger descriptions may still explain user interactions when they initiate internal execution.

### 12.5. State comparison layout

Preserve the following visual structure:

- Preconditions.
- Scenario selector, when applicable.
- Scenario context.
- Two-column state comparison.
- Trigger and execution path diagram.

Each entity name spans the full width above its paired values.

Changed resulting values receive accent-colored text and a subtle accent-colored border and background.

Unchanged values use muted text.

Values must preserve meaningful formatting and line breaks.

Clearly state that example values are illustrative, source-grounded values rather than runtime recordings.

## 13. Execution path diagrams

Execution diagrams must be visual, directional and source-linked.

They must represent control flow without executing the application.

### 13.1. Diagram orientation

Use a predominantly top-to-bottom orientation.

The diagram begins with a trigger and ends with one or more resulting states.

Sequential operations are connected by downward arrows.

Conditional decisions divide into visually distinguishable branches.

Branches may converge only when the original control flow actually converges.

Use horizontal branches when available space permits.

Stack branches vertically in narrow containers.

### 13.2. Node types

**Trigger node**

Represents the initiating event, condition or invocation.

Use a rounded terminal shape with accent-colored text.

**Action node**

Represents an actual executable operation.

Use a rectangular, subtly bordered container.

**Decision node**

Represents an actual conditional expression, guard or branch decision.

Use the amber-toned decision palette.

**Result node**

Represents the outcome of an operation or execution branch.

Use the rounded result-terminal style.

Abstract trigger and result nodes need not have source links if they do not represent a specific executable statement.

All actual executable actions must have source references.

### 13.3. Action node content

Each executable node must contain:

- Concise action title.
- Description of what occurs.
- Source file name.
- Relevant function or entity name, where applicable.
- Exact source line range.

Use meaningful action titles rather than relying exclusively on function names.

For example:

- Resolve active editor.
- Copy draft Map.
- Validate selected IDs.
- Schedule animation frame.
- Rebuild cached composite.
- Publish updated state.

### 13.4. Conditional branches

Branch labels must reflect actual source conditions.

Examples:

- Valid / Invalid.
- Cache valid / Cache invalid.
- Active editor exists / No active editor.
- Frame pending / No frame pending.

Where conditional paths are documented, provide scenarios with corresponding internal start and resulting states.

Selecting a scenario must highlight its corresponding branches.

Selecting a branch must update the state comparison to a compatible scenario.

An All paths control must allow the complete conditional structure to remain visible.

Unselected branches must remain inspectable, although visually dimmed.

Do not represent incompatible branch outcomes as a single resulting state.

### 13.5. Asynchronous operations and notifications

Do not falsely represent asynchronous callbacks, subscriptions or independently scheduled work as synchronous sequential calls.

Distinguish between:

- Callback registration.
- Callback invocation.
- Subscription notification.
- State publication.
- Animation-frame scheduling.
- Animation-frame execution.
- React re-rendering.
- Resource readiness events.

Use labelled arrows where necessary.

If multiple consumers independently observe a state change, represent them as independent branches rather than inventing a fixed execution order.

## 14. Source-linking accuracy

This is a critical documentation requirement.

### 14.1. Structural references

Architecture and Entities may reference:

- Complete classes.
- Complete functions.
- Interfaces.
- Type aliases.
- Variable declarations.
- Class members.

Their purpose is to explain structural definitions.

### 14.2. Execution references

Execution diagram nodes must highlight the smallest relevant executable source range that demonstrates the described action.

Appropriate source ranges include:

- Actual function calls.
- Conditional expressions.
- Variable assignments.
- Object creation.
- State mutations.
- Callback registrations.
- Callback invocations.
- Return statements.
- Relevant JSX expressions.
- Resource creation and disposal.

An execution node must never highlight an interface or type alias instead of the described operation.

Do not highlight an entire function when the node describes one specific statement within that function.

Do not resolve source links using declaration names alone when multiple matching declarations exist.

Use the exact file path, enclosing declaration and relevant executable statement.

### 14.3. Related source locations

When an operation involves multiple source locations, provide an expandable Related source locations section beneath the selected diagram node.

Secondary references may include:

- Call site.
- Function implementation.
- Relevant conditional check.
- Callback implementation.
- State mutation.
- Notification dispatch.
- Subscription consumer.

Each reference must have a meaningful label and exact source range.

The primary reference must represent the action described by the node most directly.

### 14.4. Cross-file execution

Execution paths may freely cross subsystem and file boundaries.

Do not restrict an execution diagram to files owned by its documented subsystem.

If the actual implementation delegates an operation to another subsystem, the diagram must reference that subsystem's actual implementation.

## 15. Source code panel

The source code panel provides direct inspection of the original application source.

It must contain:

- Source code heading.
- Current highlighted line range.
- Source file dropdown.
- Full original source path.
- Search files / declarations input.
- Search results.
- Source code with line numbers.
- Associated subsystem links.
- Expandable Imports / consumers information.

### 15.1. Source rendering

Preserve:

- Original source contents.
- Original line numbers.
- Original indentation.
- Blank lines.
- Comments.
- Imports.
- Declaration order.

Line endings may be normalized consistently.

Source code must not be rewritten for documentation purposes.

Highlight syntax using the defined syntax palette.

Highlight selected source ranges using the accent background and left border.

Automatically scroll the highlighted range into view.

### 15.2. Source inspection behavior

Clicking an architecture entity, declaration or execution node must:

1. Resolve the corresponding source file.
2. Reveal the source panel if collapsed.
3. Display the original source.
4. Highlight the relevant line range.
5. Scroll the highlighted source into view.
6. Synchronize the selected file in the file explorer.

Inspecting source must not unexpectedly navigate away from the current subsystem page.

### 15.3. Reverse navigation

The source panel must also provide navigation back into the documentation.

Clicking a source line number should identify the enclosing declaration when available.

Provide a Reveal in documentation action that navigates to the associated subsystem and declaration.

Display associated subsystem links for shared source files.

### 15.4. Dependencies

Extract imports and reverse-import relationships from the original source.

Display local dependencies as clickable source references.

External dependencies may be displayed as plain technical references.

Distinguish type-only imports from runtime dependencies where the source permits.

An import relationship alone must not be presented as evidence that a specific function executes.

## 16. File explorer

The file explorer represents the physical application source directory structure.

It must be generated automatically from the supplied source paths.

It must not be manually maintained as a separate hierarchy.

The panel must contain:

- Files heading.
- File count.
- Filter file paths input.
- Collapse all button.
- Expand all button.
- Expandable directory tree.
- Clickable source files.

Preserve the original directory and file names.

Use compact type indicators for TypeScript, TSX, CSS and other included file types.

Selecting a file must display its original source.

When another documentation section opens a file, automatically expand its parent directories and highlight the selected file.

Logical subsystem categories and physical file directories must remain separate navigation structures.

## 17. Buttons and interactive controls

Use a consistent set of controls throughout the documentation.

### 17.1. Workspace controls

- Navigation toggle: ☰
- COMPAMENT home action.
- Jump to… dropdown.
- Hide source ⟫
- Show source ⟪
- Show files
- Hide files

### 17.2. Section navigation

- Architecture
- Entities
- Key execution paths ↓

These controls scroll within the current documentation page.

### 17.3. Source inspection

- Inspect complete file
- Inspect source
- Related source locations
- Reveal [declaration] in documentation
- Imports / consumers
- Module dependencies

### 17.4. File explorer controls

- Collapse all
- Expand all
- Filter file paths…

### 17.5. Execution path controls

- Scenario dropdown.
- All paths.
- Condition-specific branch buttons.
- Clickable execution nodes.
- Expandable related source references.

Do not introduce playback, step-forward, reset, simulation or debugger controls.

### 17.6. Control styling

Standard controls use:

- Dark input background.
- 1px structural border.
- Approximately 5px border radius.
- 12px text for general controls.
- 10–11px text for compact technical controls.
- Accent-colored hover borders.
- Visible keyboard focus outlines.

Text-based source and subsystem links should use minimal transparent styling rather than heavy button containers.

## 18. Interconnection of subsystems

The documentation must represent the application as an architectural graph, not merely a hierarchy.

A subsystem may:

- Contain multiple entities.
- Depend on other subsystems.
- Provide functionality to multiple consumers.
- Observe another subsystem.
- Modify state owned by another subsystem.
- Participate in multiple execution paths.

Each subsystem must have one canonical documentation definition.

Other subsystems must reference that definition through stable identifiers.

Do not duplicate entire subsystem descriptions across documentation pages.

A shared source file may belong to multiple subsystem contexts.

Physical file ownership must not be confused with logical dependency or usage.

### 18.1. Application-level architecture

The Application page must connect all major subsystem categories.

It should explain how application state, UI components, tools, rendering, raster operations and property systems cooperate.

Previously documented subsystems should appear as expandable or clickable entities within the larger application architecture.

### 18.2. Navigation synchronization

Maintain synchronization between:

- Active subsystem.
- Architectural entity.
- Selected source file.
- Selected source range.
- Selected execution node.
- File explorer selection.

Navigation must work in multiple directions:

- Subsystem → source.
- Architecture entity → source.
- Execution node → source.
- Source → associated subsystem.
- File explorer → source.
- Connected subsystem → documentation.

Use stable URL hash identifiers for subsystem pages.

## 19. Documentation data architecture

Separate documentation content from rendering and interaction logic.

Do not manually duplicate the HTML implementation of each subsystem page.

Use shared rendering functions driven by structured data.

### 19.1. Source definitions

Maintain a central source dictionary equivalent to `SOURCES` in the reference implementation.

Each source file definition contains:

- Original relative path.
- Original source text.
- Extracted declarations.
- Declaration names.
- Declaration kinds.
- Parent declarations.
- Start and end line numbers.
- Signatures.
- Import dependencies.

All source references throughout the documentation must resolve through this dictionary.

### 19.2. Subsystem definitions

Maintain a central collection equivalent to `TOPICS`.

Each subsystem definition contains:

- Stable identifier.
- Title.
- Architectural category.
- Overview.
- Associated source files.
- Relationships to other subsystems.
- Execution paths.
- Optional implementation notes.

### 19.3. Execution path definitions

Each execution path contains:

- Title.
- Description.
- Ordered execution nodes.
- Conditional branches, where applicable.
- Preconditions.
- State-transition scenarios.

Each node contains, where applicable:

- Unique identifier.
- Node kind.
- Action title.
- Action description.
- Source file.
- Source start line.
- Source end line.
- Enclosing entity.
- Related source references.
- Incoming connection label.
- Conditional branches.

### 19.4. State-transition definitions

Each execution path contains a state-transition definition.

Each scenario contains:

- Scenario label.
- Internal scenario context.
- Paired state values.
- Corresponding conditional branch selections.

Each paired state value contains:

- Internal entity or expression.
- Before value.
- After value.

The same definition must drive both the state comparison and corresponding branch emphasis.

### 19.5. Separation of concerns

The documentation implementation should distinguish:

- Source extraction.
- Declaration extraction.
- Dependency extraction.
- Documentation content definitions.
- HTML rendering.
- Workspace styling.
- Navigation logic.
- Source inspection logic.
- Diagram rendering.
- State comparison rendering.

The final output may embed all these parts within one standalone HTML file.

Do not reintroduce an application execution runtime.

## 20. Documentation generation process

For each new Compament version:

### 20.1. Inspect the source snapshot

Determine:

- Application version.
- Available source directories.
- Original file hierarchy.
- Application entry points.
- Existing subsystem boundaries.
- New or removed systems.
- Changed architectural responsibilities.

### 20.2. Extract source metadata

Programmatically extract:

- Original source files.
- Declaration names and kinds.
- Parent-child declaration relationships.
- Function signatures.
- Source line ranges.
- Imports and reverse dependencies.

Use syntax-aware parsing wherever practical.

### 20.3. Update subsystem definitions

Review the previous documentation against the new source.

- Retain still-valid descriptions.
- Rewrite changed responsibilities.
- Remove obsolete architectural entities.
- Add newly introduced subsystems.
- Update interconnections.
- Reassign files where necessary.

Do not simply replace the embedded source while preserving potentially outdated descriptions and diagrams.

### 20.4. Update execution paths

For each subsystem:

- Identify significant execution paths.
- Verify actual function calls and conditions.
- Define preconditions.
- Define paired internal states.
- Define branch-specific scenarios.
- Resolve exact executable source ranges.
- Add relevant secondary source references.
- Verify resulting values against the current implementation.

### 20.5. Generate HTML

Reuse the established:

- Dark green visual design.
- Color palette.
- Typography.
- Workspace layout.
- Navigation system.
- Section structure.
- Diagram renderer.
- Source inspector.
- File explorer.
- State comparison renderer.

Update the documentation content rather than redesigning the interface for every application version.

Remove unused implementation code and obsolete styles inherited from previous documentation revisions.

## 21. Verification requirements

Before publishing a new documentation version, verify the following.

### 21.1. Source integrity

- Every included source file matches the supplied source snapshot.
- All source paths are valid.
- All source line references exist.
- No source content has been unintentionally modified.
- All associated files are represented in the file explorer.

### 21.2. Architectural accuracy

- Every documented subsystem exists in the current implementation.
- Responsibilities match the source.
- Connections describe actual relationships.
- Shared entities are not incorrectly represented as exclusive ownership.
- Removed systems do not remain in the documentation.

### 21.3. Execution path accuracy

- Every execution path represents actual application behavior.
- Every executable node highlights the corresponding operation.
- No executable node references only an interface or type declaration.
- Call sites and implementations are correctly distinguished.
- Conditions reflect actual source expressions.
- Asynchronous operations are represented accurately.
- Independent consumers are not presented as an invented sequential call chain.

### 21.4. State-transition accuracy

- Every scenario defines internal start and resulting states.
- Both states describe the same entities.
- All values are consistent with the scenario preconditions.
- Resulting values correspond to actual source behavior.
- All documented conditional outcomes have compatible scenarios.
- No-op operations correctly preserve state.
- No observable user states are included.
- Illustrative values are distinguishable from runtime recordings.

### 21.5. Interaction testing

Verify in a browser:

- Subsystem navigation.
- Subsystem search.
- Section navigation.
- Architecture expansion.
- Entity inspection.
- Source highlighting.
- Related source references.
- Scenario selection.
- Branch selection.
- Source file search.
- File tree navigation.
- Panel collapsing and expanding.
- Panel resizing.
- Responsive layout behavior.

Interaction testing must verify documentation functionality, not application execution.

Valid navigation alone is not sufficient evidence of semantic source-linking accuracy.

## 22. Maintainability principles

The documentation must not become a second implementation of Compament.

Automatically generate information that can be reliably extracted from source.

Manually curate information that requires architectural understanding, particularly:

- Subsystem responsibilities.
- Logical system boundaries.
- Significant execution paths.
- Internal state-transition examples.
- Semantic relationships.
- Important architectural decisions.

Prefer a small number of accurate, meaningful execution paths over exhaustive documentation of every possible operation.

Do not document trivial implementation details unless they are relevant to understanding a subsystem.

Do not introduce complex functionality merely because it is technically possible.

The documentation must evolve alongside Compament without becoming a disproportionate development or maintenance burden.

## 23. Fundamental principles

- One application source snapshot.
- One canonical definition per subsystem.
- One shared documentation interface.
- Multiple interconnected architectural perspectives.
- Exact source-linked execution paths.
- Symmetrical internal state transformations.
- Progressive disclosure of complexity.
- No duplicate application implementation.

Architecture explains how the application is organized.

Entities explain what constitutes its implementation.

Execution paths explain how its internal state is transformed.

Source code provides the authoritative implementation behind every explanation.
