# AiMegos Codex Resource Pack

This folder contains:
- `prompts/00-master-prompt.md` — overall product vision and technical constraints.
- `prompts/01...07` — staged prompts to run one at a time in Codex.
- `assets/references/aimegos-visual-moodboard.png` — generated visual direction board.

## How to use
1. Open the existing AiMegos project in VS Code/Codex.
2. Give Codex `00-master-prompt.md` first.
3. Ask it to audit only; do not let it rewrite everything immediately.
4. Attach or point Codex to the moodboard image.
5. Run the stage prompts in numerical order, reviewing changes after each stage.
6. Run `npm run build` after meaningful changes and commit working stages to Git.

## Important
The moodboard is a single visual reference board, not a set of production-ready textures or individual 3D assets. It contains illustrative UI text and should be treated as visual inspiration only. Codex must preserve the actual business content from the live AiMegos site/project and must not invent services or claims.
