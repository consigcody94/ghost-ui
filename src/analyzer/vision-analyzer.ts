import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { Config } from '../core/config.js';
import { CaptureResult } from '../recorder/browser-recorder.js';

export interface AnalysisResult {
  componentStructure: ComponentNode;
  suggestedName: string;
  description: string;
  colors: ColorPalette;
  typography: TypographyInfo;
  animations: AnimationSuggestion[];
  accessibility: A11ySuggestion[];
}

export interface ComponentNode {
  tag: string;
  className?: string;
  children: ComponentNode[];
  text?: string;
  props?: Record<string, string>;
  styles?: Record<string, string>;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string[];
}

export interface TypographyInfo {
  headingFont: string;
  bodyFont: string;
  sizes: Record<string, string>;
}

export interface AnimationSuggestion {
  trigger: 'mount' | 'hover' | 'click' | 'scroll';
  type: 'fade' | 'slide' | 'scale' | 'rotate' | 'custom';
  duration: number;
  easing: string;
  properties: Record<string, { from: string; to: string }>;
}

export interface A11ySuggestion {
  element: string;
  issue: string;
  fix: string;
}

export class VisionAnalyzer {
  private openai?: OpenAI;
  private anthropic?: Anthropic;
  private config: Config;

  constructor(config: Config) {
    this.config = config;

    if (config.ai.provider === 'openai') {
      this.openai = new OpenAI({
        apiKey: config.ai.apiKey || process.env.OPENAI_API_KEY,
      });
    } else if (config.ai.provider === 'anthropic') {
      this.anthropic = new Anthropic({
        apiKey: config.ai.apiKey || process.env.ANTHROPIC_API_KEY,
      });
    }
  }

  async analyze(capture: CaptureResult): Promise<AnalysisResult> {
    const screenshotBase64 = capture.screenshot.toString('base64');
    const prompt = this.buildAnalysisPrompt(capture);

    let analysisText: string;

    if (this.config.ai.provider === 'openai' && this.openai) {
      const response = await this.openai.chat.completions.create({
        model: this.config.ai.model,
        messages: [
          {
            role: 'system',
            content: `You are an expert UI/UX developer. Analyze the provided screenshot and HTML to understand the component structure, styling, and interactions. Output your analysis as JSON.`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${screenshotBase64}`,
                },
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
        temperature: this.config.ai.creativity,
        response_format: { type: 'json_object' },
      });

      analysisText = response.choices[0].message.content || '{}';
    } else if (this.config.ai.provider === 'anthropic' && this.anthropic) {
      const response = await this.anthropic.messages.create({
        model: this.config.ai.model,
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/png',
                  data: screenshotBase64,
                },
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
        system: `You are an expert UI/UX developer. Analyze the provided screenshot and HTML to understand the component structure, styling, and interactions. Output your analysis as JSON.`,
      });

      analysisText = response.content[0].type === 'text' ? response.content[0].text : '{}';
    } else if (this.config.ai.provider === 'local') {
      // Local model (e.g., Ollama with LLaVA)
      const response = await fetch(`${this.config.ai.endpoint}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.config.ai.model,
          prompt: prompt,
          images: [screenshotBase64],
          stream: false,
        }),
      });

      const data = await response.json();
      analysisText = data.response;
    } else {
      throw new Error(`Unknown AI provider: ${this.config.ai.provider}`);
    }

    return this.parseAnalysis(analysisText);
  }

  private buildAnalysisPrompt(capture: CaptureResult): string {
    return `Analyze this UI component and provide a detailed breakdown.

## HTML Structure
\`\`\`html
${capture.html.slice(0, 5000)}
\`\`\`

## Computed Styles (excerpt)
\`\`\`json
${JSON.stringify(Object.fromEntries(Object.entries(capture.styles).slice(0, 10)), null, 2)}
\`\`\`

## Detected Animations
${JSON.stringify(capture.animations, null, 2)}

## Detected Interactions
${JSON.stringify(capture.interactions, null, 2)}

---

Analyze the screenshot and the provided data. Return a JSON object with:

{
  "suggestedName": "ComponentName in PascalCase",
  "description": "Brief description of what this component is",
  "componentStructure": {
    "tag": "div|nav|section|etc",
    "className": "semantic class name",
    "children": [...recursive structure],
    "text": "text content if any",
    "props": {"key": "value"},
    "styles": {"property": "value"}
  },
  "colors": {
    "primary": "#hex",
    "secondary": "#hex",
    "background": "#hex",
    "text": "#hex",
    "accent": ["#hex", ...]
  },
  "typography": {
    "headingFont": "font-family",
    "bodyFont": "font-family",
    "sizes": {"heading": "size", "body": "size", ...}
  },
  "animations": [
    {
      "trigger": "mount|hover|click|scroll",
      "type": "fade|slide|scale|rotate|custom",
      "duration": 300,
      "easing": "ease-out",
      "properties": {
        "opacity": {"from": "0", "to": "1"},
        ...
      }
    }
  ],
  "accessibility": [
    {
      "element": "description",
      "issue": "what's wrong",
      "fix": "how to fix"
    }
  ]
}

Focus on:
1. Identifying the semantic structure (nav, header, card, etc.)
2. Extracting the visual design system (colors, spacing, typography)
3. Understanding any animations or interactions
4. Suggesting accessibility improvements`;
  }

  private parseAnalysis(text: string): AnalysisResult {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      return {
        suggestedName: parsed.suggestedName || 'Component',
        description: parsed.description || '',
        componentStructure: parsed.componentStructure || { tag: 'div', children: [] },
        colors: parsed.colors || {
          primary: '#000000',
          secondary: '#666666',
          background: '#ffffff',
          text: '#000000',
          accent: [],
        },
        typography: parsed.typography || {
          headingFont: 'system-ui',
          bodyFont: 'system-ui',
          sizes: {},
        },
        animations: parsed.animations || [],
        accessibility: parsed.accessibility || [],
      };
    } catch (error) {
      console.error('Failed to parse analysis:', error);
      return {
        suggestedName: 'Component',
        description: 'Unable to analyze component',
        componentStructure: { tag: 'div', children: [] },
        colors: {
          primary: '#000000',
          secondary: '#666666',
          background: '#ffffff',
          text: '#000000',
          accent: [],
        },
        typography: {
          headingFont: 'system-ui',
          bodyFont: 'system-ui',
          sizes: {},
        },
        animations: [],
        accessibility: [],
      };
    }
  }
}
