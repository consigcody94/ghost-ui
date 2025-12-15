<div align="center">

<!-- Animated Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,8,10&height=200&section=header&text=👻%20GHOST-UI&fontSize=80&fontColor=fff&animation=twinkling&fontAlignY=35&desc=Turn%20Any%20Website%20Into%20Your%20Component%20Library&descAlignY=55&descSize=18"/>

<br/>

<!-- Badges Row 1 -->
<p>
<a href="https://www.npmjs.com/package/ghost-ui"><img src="https://img.shields.io/badge/npm-Package-CB3837?style=for-the-badge&logo=npm&logoColor=white" alt="npm"/></a>
<a href="https://chrome.google.com/webstore"><img src="https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome"/></a>
<a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License"/></a>
<a href="#"><img src="https://img.shields.io/badge/AI-Vision-9b59b6?style=for-the-badge" alt="AI Vision"/></a>
</p>

<!-- Badges Row 2 -->
<p>
<img src="https://img.shields.io/badge/TypeScript-✓-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
<img src="https://img.shields.io/badge/React-Ready-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React"/>
<img src="https://img.shields.io/badge/Vue-Ready-4FC08D?style=flat-square&logo=vue.js&logoColor=white" alt="Vue"/>
<img src="https://img.shields.io/badge/Svelte-Ready-FF3E00?style=flat-square&logo=svelte&logoColor=white" alt="Svelte"/>
<img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind"/>
<img src="https://img.shields.io/badge/Framer-Motion-0055FF?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion"/>
</p>

<br/>

<!-- Tagline Box -->
<table>
<tr>
<td>

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║   👻  GHOST-UI: Steal like an artist (in 5 seconds)                         ║
║                                                                              ║
║       🎯  Point and click any element on any website                         ║
║       📹  Record hover states, animations, interactions                      ║
║       🤖  AI Vision analyzes and generates clean code                        ║
║       ⚛️   Output: React, Vue, Svelte, or Vanilla HTML/CSS                   ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

</td>
</tr>
</table>

<br/>

<!-- Quick Links -->
[**🚀 Quick Start**](#-quick-start) · [**✨ Features**](#-features) · [**🎬 How It Works**](#-how-it-works) · [**⚙️ Configuration**](#%EF%B8%8F-configuration) · [**🖥️ CLI**](#%EF%B8%8F-cli-commands) · [**📖 API**](#-api-usage)

<br/>

</div>

---

<br/>

## 🎯 The Problem vs The Solution

<table>
<tr>
<td width="50%">

### ❌ The Problem
```
You: *sees amazing navbar on Stripe*
You: *opens DevTools*
You: *sees 47 minified CSS classes*
You: *sees obfuscated JavaScript*
You: *cries*
You: *spends 3 hours recreating*
```

</td>
<td width="50%">

### ✅ The Solution
```
You: *clicks Ghost-UI extension*
You: *hovers over the navbar*
You: *clicks "Stop"*

Ghost-UI: "Here's your Navbar.tsx
           with Framer Motion
           animations"

You: *ships feature before lunch*
```

</td>
</tr>
</table>

<br/>

---

<br/>

## 🚀 Quick Start

### Browser Extension (Recommended)

1. Install from [Chrome Web Store](https://chrome.google.com/webstore/ghost-ui) or [Firefox Add-ons](https://addons.mozilla.org/ghost-ui)
2. Navigate to any website
3. Click the Ghost-UI icon
4. Select an element or record an interaction
5. Get your code!

### CLI (For Automation)

```bash
# Install globally
npm install -g ghost-ui

# Capture a static element
ghost-ui capture https://stripe.com --selector ".navbar" --output Navbar.tsx

# Record an interaction
ghost-ui record https://apple.com --duration 5s --output HeroAnimation.tsx
```

<br/>

---

<br/>

## ✨ Features

### 🎯 Visual Element Capture

Point and click to capture any element. Ghost-UI analyzes the visual appearance and generates semantic code.

```
┌─────────────────────────────────────────────────────────────────┐
│                       WHAT YOU SEE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────┐                           │
│  │  ████  Stripe                   │                           │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │                           │
│  │  Products ▼  Solutions ▼  ...   │                           │
│  └─────────────────────────────────┘                           │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                       WHAT YOU GET                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  export function Navbar() {                                     │
│    return (                                                     │
│      <nav className="flex items-center justify-between">       │
│        <Logo />                                                 │
│        <NavLinks />                                             │
│        <CTAButton />                                            │
│      </nav>                                                     │
│    );                                                           │
│  }                                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 📹 Interaction Recording

Record hover states, click animations, scroll effects, and more:

```typescript
// Captured from: apple.com hero section
export function HeroSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <h1 className="text-6xl font-semibold tracking-tight">
        iPhone 15 Pro
      </h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Titanium. So strong. So light. So Pro.
      </motion.p>
    </motion.div>
  );
}
```

### 🎨 Multiple Output Formats

<div align="center">

| Framework | Status | Animation Library |
|:---------:|:------:|:-----------------:|
| **React + Tailwind** | ✅ Full | Framer Motion |
| **React + CSS Modules** | ✅ Full | CSS Animations |
| **Vue 3 + Tailwind** | ✅ Full | Vue Transitions |
| **Svelte** | ✅ Full | Svelte Transitions |
| **Vanilla HTML/CSS** | ✅ Full | CSS Animations |
| **React Native** | 🚧 Beta | Reanimated |

</div>

### 🔍 Smart Animation Detection

Ghost-UI doesn't just screenshot—it understands motion:

```
┌─────────────────────────────────────────────────────────────────┐
│                    ANIMATION DETECTION                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ✅  CSS Transitions    → Captures timing, easing, properties   │
│  ✅  CSS Animations     → Extracts keyframes                    │
│  ✅  JS Animations      → Records WAAPI, GSAP patterns          │
│  ✅  Scroll Effects     → Detects parallax, reveal animations   │
│  ✅  Hover States       → Captures interaction feedback         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

<br/>

---

<br/>

## 🎬 How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                         GHOST-UI                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌─────────────────┐   │
│  │   Browser    │───▶│   Recorder   │───▶│   Screenshot    │   │
│  │  Extension   │    │  (Playwright)│    │   + DOM Snap    │   │
│  └──────────────┘    └──────────────┘    └────────┬────────┘   │
│                                                    │            │
│                                                    ▼            │
│  ┌──────────────┐    ┌──────────────┐    ┌─────────────────┐   │
│  │   Output     │◀───│   Code Gen   │◀───│  Vision Model   │   │
│  │  Component   │    │   Engine     │    │  (GPT-4o/etc)   │   │
│  └──────────────┘    └──────────────┘    └─────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

<div align="center">

| Step | Action |
|:----:|:-------|
| **1. Capture** | Browser extension or Playwright captures screenshot + computed styles + DOM structure |
| **2. Analyze** | Vision-Language Model analyzes the visual design and interaction patterns |
| **3. Generate** | Code generation engine outputs clean, semantic code in your chosen framework |
| **4. Refine** | Optional iteration loop to adjust styling or behavior |

</div>

<br/>

---

<br/>

## ⚙️ Configuration

Create `ghost-ui.config.ts` in your project:

```typescript
import { defineConfig } from 'ghost-ui';

export default defineConfig({
  // Output settings
  output: {
    framework: 'react',        // 'react' | 'vue' | 'svelte' | 'vanilla'
    styling: 'tailwind',       // 'tailwind' | 'css-modules' | 'styled-components'
    animation: 'framer-motion', // 'framer-motion' | 'css' | 'gsap'
    typescript: true,
  },

  // AI settings
  ai: {
    provider: 'openai',        // 'openai' | 'anthropic' | 'local'
    model: 'gpt-4o',
    creativity: 0.3,           // 0-1, lower = more faithful to original
  },

  // Component settings
  component: {
    extractColors: true,       // Extract to CSS variables
    useSemanticHTML: true,     // Use proper HTML elements
    addA11y: true,             // Add ARIA attributes
    responsive: true,          // Generate responsive variants
  },

  // Recording settings
  recorder: {
    captureHover: true,
    captureClick: true,
    captureScroll: true,
    maxDuration: 10000,        // ms
  },
});
```

<br/>

---

<br/>

## 🖥️ CLI Commands

```bash
# Capture a single element
ghost-ui capture <url> --selector <css-selector>

# Record an interaction
ghost-ui record <url> --duration <time>

# Interactive mode (opens browser)
ghost-ui interactive <url>

# Convert existing screenshot to component
ghost-ui from-image ./screenshot.png

# Batch process multiple elements
ghost-ui batch --config ./captures.json
```

### Examples

```bash
# Capture Stripe's pricing table
ghost-ui capture https://stripe.com/pricing \
  --selector ".pricing-table" \
  --framework react \
  --output PricingTable.tsx

# Record Apple's scroll animation
ghost-ui record https://apple.com/iphone \
  --duration 5s \
  --scroll \
  --output ScrollReveal.tsx

# Capture with custom AI prompt
ghost-ui capture https://linear.app \
  --selector ".issue-card" \
  --prompt "Make it dark mode with purple accents"
```

<br/>

---

<br/>

## 📖 API Usage

```typescript
import { GhostUI } from 'ghost-ui';

const ghost = new GhostUI({
  ai: { provider: 'openai', model: 'gpt-4o' },
  output: { framework: 'react', styling: 'tailwind' },
});

// Capture from URL
const component = await ghost.capture({
  url: 'https://stripe.com',
  selector: '.hero-section',
});

console.log(component.code);
// → React component code

console.log(component.styles);
// → Extracted styles

console.log(component.assets);
// → Referenced images/icons
```

<br/>

---

<br/>

## 🤖 Local AI Support

Run completely offline with local models:

```typescript
// ghost-ui.config.ts
export default defineConfig({
  ai: {
    provider: 'local',
    endpoint: 'http://localhost:11434',  // Ollama
    model: 'llava:34b',                   // Vision model
  },
});
```

<div align="center">

| Provider | Link |
|:--------:|:----:|
| **Ollama** with LLaVA | [ollama.ai](https://ollama.ai) |
| **LocalAI** | [localai.io](https://localai.io) |
| **OpenAI-compatible** | Any endpoint |

</div>

<br/>

---

<br/>

## ⚖️ Ethical Usage

<div align="center">

```
┌─────────────────────────────────────────────────────────────────┐
│                    GHOST-UI ETHICS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ✅  Learn from great designs                                   │
│  ✅  Understand animation techniques                            │
│  ✅  Speed up prototyping                                       │
│  ✅  Study accessibility patterns                               │
│                                                                 │
│  ❌  Don't copy proprietary designs verbatim                    │
│  ❌  Don't violate copyright                                    │
│  ❌  Don't pass off others' work as your own                    │
│                                                                 │
│  ⚠️   Always credit inspiration and create original work        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

</div>

<br/>

---

<br/>

## 📊 Comparison

<div align="center">

| Feature | Ghost-UI | Screenshot-to-Code | Figma-to-Code |
|:-------:|:--------:|:-----------------:|:-------------:|
| Live website capture | ✅ | ❌ | ❌ |
| Animation capture | ✅ | ❌ | ❌ |
| Interaction recording | ✅ | ❌ | ❌ |
| Multiple frameworks | ✅ | React only | Varies |
| Local AI support | ✅ | ❌ | ❌ |
| Browser extension | ✅ | ❌ | ❌ |
| CLI tool | ✅ | ❌ | ❌ |

</div>

<br/>

---

<br/>

## 🗺️ Roadmap

- [x] Chrome extension
- [x] Firefox extension
- [x] React + Tailwind output
- [x] Vue 3 support
- [x] Svelte support
- [x] Animation capture
- [ ] Safari extension
- [ ] React Native output
- [ ] Figma plugin (export TO Figma)
- [ ] Design system extraction
- [ ] Component library generation

<br/>

---

<br/>

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

```bash
git clone https://github.com/your-org/ghost-ui.git
cd ghost-ui
pnpm install
pnpm dev
```

<br/>

---

<br/>

## 📄 License

<div align="center">

**MIT License** © Ghost-UI Contributors

</div>

<br/>

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,8,10&height=100&section=footer"/>

<br/>

**👻 Ghost-UI** — *Stop reverse-engineering. Start shipping.*

<br/>

*"Good artists copy. Great artists ship before lunch."*

<br/>

[⬆ Back to Top](#-ghost-ui)

</div>
