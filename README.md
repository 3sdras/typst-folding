# Typst Folding

VSCode extension that adds folding support for [Typst](https://typst.app) documents.

## Features

Fold any of the following constructs:

- **Sections** — headings `=`, `==`, `===`, etc. (nested, hierarchical)
- **Block comments** — `/* ... */`
- **Code fences** — ` ```...``` `
- **Brace blocks** — `#let`, `#show`, `#for`, `#if`, and any `{ ... }` spanning multiple lines

Folding is fully **nested**: collapsing a top-level `=` section hides all its subsections too.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Alt+Z` | Toggle fold at cursor |
| `Alt+Shift+Z` | Fold all |
| `Alt+Ctrl+Z` | Unfold all |

VSCode's built-in fold shortcuts also work (`⌘⌥[` / `⌘⌥]` on Mac).

## Installation

### From source

```bash
git clone https://github.com/3sdras/typst-folding.git
cd typst-folding
npm install
npm run build
```

`npm run build` compiles the extension and copies it to `~/.vscode/extensions/`. Reload VSCode afterwards (`Cmd+Shift+P` → **Developer: Reload Window**).

### Compatibility

Works standalone or alongside [tinymist](https://marketplace.visualstudio.com/items?itemName=myriad-dreamin.tinymist) — this extension only adds folding ranges and does not conflict with syntax highlighting or LSP features provided by other Typst extensions.

## Example

```typst
= Introduction        <- folds the entire section
Some text here.

== Background         <- folds only this subsection
More text.

#let greet(name) = { <- folds this block
  "Hello, " + name
}

/*                    <- folds this comment
  This is a
  block comment
*/
```

## License

MIT
