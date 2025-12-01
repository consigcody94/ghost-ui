# Contributing to Ghost-UI

Thank you for your interest in contributing to Ghost-UI! This document provides guidelines for contributing.

## Development Setup

1. Fork and clone the repository:
```bash
git clone https://github.com/your-username/ghost-ui.git
cd ghost-ui
```

2. Install dependencies:
```bash
pnpm install
```

3. Install Playwright browsers:
```bash
pnpm exec playwright install chromium
```

4. Build the project:
```bash
pnpm build
```

5. Run tests:
```bash
pnpm test
```

## Project Structure

```
ghost-ui/
├── src/
│   ├── core/           # Configuration
│   ├── recorder/       # Browser capture via Playwright
│   ├── analyzer/       # Vision model analysis
│   ├── generators/     # Component generation (React, Vue, etc.)
│   └── cli/            # CLI commands
├── packages/
│   ├── browser-extension/  # Chrome/Firefox extension
│   └── vscode-extension/   # VS Code extension
├── tests/              # Test files
└── docs/               # Documentation
```

## Development Workflow

1. Create a feature branch:
```bash
git checkout -b feature/your-feature-name
```

2. Make your changes and add tests

3. Ensure all tests pass:
```bash
pnpm test
```

4. Type check:
```bash
pnpm typecheck
```

5. Lint:
```bash
pnpm lint
```

6. Commit using conventional commits:
```bash
git commit -m "feat: add vue support"
```

## Adding Framework Support

To add a new output framework (e.g., Svelte):

1. Create a new generator in `src/generators/`:
```typescript
// src/generators/svelte-generator.ts
export class SvelteGenerator {
  generate(analysis: AnalysisResult): GeneratedComponent {
    // Implementation
  }
}
```

2. Register in the CLI and main module

3. Add tests for the new generator

## Adding Animation Support

To add support for a new animation library:

1. Update the config schema in `src/core/config.ts`
2. Add generation logic in the appropriate generator
3. Update the README with examples

## Testing

We use Vitest for testing:

```typescript
// src/generators/react-generator.test.ts
import { describe, it, expect } from 'vitest';
import { ReactGenerator } from './react-generator';

describe('ReactGenerator', () => {
  it('should generate valid React component', () => {
    // Test implementation
  });
});
```

## Code Style

- Use TypeScript strict mode
- Prefer explicit types
- Use meaningful names
- Keep functions focused

## Questions?

Open an issue or discussion for questions about contributing.
