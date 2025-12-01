import { z } from 'zod';
import { cosmiconfig } from 'cosmiconfig';

export const ConfigSchema = z.object({
  output: z.object({
    framework: z.enum(['react', 'vue', 'svelte', 'vanilla']).default('react'),
    styling: z.enum(['tailwind', 'css-modules', 'styled-components', 'emotion']).default('tailwind'),
    animation: z.enum(['framer-motion', 'css', 'gsap', 'vue-transitions', 'svelte-transitions']).default('framer-motion'),
    typescript: z.boolean().default(true),
    outputDir: z.string().default('./components'),
  }).default({}),

  ai: z.object({
    provider: z.enum(['openai', 'anthropic', 'local']).default('openai'),
    model: z.string().default('gpt-4o'),
    endpoint: z.string().optional(),
    apiKey: z.string().optional(),
    creativity: z.number().min(0).max(1).default(0.3),
  }).default({}),

  component: z.object({
    extractColors: z.boolean().default(true),
    useSemanticHTML: z.boolean().default(true),
    addA11y: z.boolean().default(true),
    responsive: z.boolean().default(true),
    extractAssets: z.boolean().default(true),
  }).default({}),

  recorder: z.object({
    captureHover: z.boolean().default(true),
    captureClick: z.boolean().default(true),
    captureScroll: z.boolean().default(true),
    maxDuration: z.number().default(10000),
    fps: z.number().default(30),
  }).default({}),

  browser: z.object({
    headless: z.boolean().default(true),
    viewport: z.object({
      width: z.number().default(1920),
      height: z.number().default(1080),
    }).default({}),
    userAgent: z.string().optional(),
  }).default({}),
});

export type Config = z.infer<typeof ConfigSchema>;

export async function loadConfig(cwd: string = process.cwd()): Promise<Config> {
  const explorer = cosmiconfig('ghost-ui', {
    searchPlaces: [
      'ghost-ui.config.ts',
      'ghost-ui.config.js',
      'ghost-ui.config.mjs',
      'ghost-ui.config.json',
      '.ghost-uirc',
    ],
  });

  const result = await explorer.search(cwd);

  if (!result || result.isEmpty) {
    return ConfigSchema.parse({});
  }

  return ConfigSchema.parse(result.config);
}

export function defineConfig(config: Partial<Config>): Config {
  return ConfigSchema.parse(config);
}
