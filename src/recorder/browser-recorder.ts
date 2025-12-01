import { chromium, Browser, Page, ElementHandle } from 'playwright';
import { Config } from '../core/config.js';

export interface CaptureResult {
  screenshot: Buffer;
  html: string;
  styles: ComputedStyleMap;
  boundingBox: BoundingBox;
  animations: AnimationData[];
  interactions: InteractionData[];
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ComputedStyleMap {
  [selector: string]: Record<string, string>;
}

export interface AnimationData {
  type: 'css-transition' | 'css-animation' | 'js-animation';
  properties: string[];
  duration: number;
  timing: string;
  keyframes?: Record<string, Record<string, string>>;
}

export interface InteractionData {
  type: 'hover' | 'click' | 'scroll' | 'focus';
  timestamp: number;
  element: string;
  beforeStyles: Record<string, string>;
  afterStyles: Record<string, string>;
}

export class BrowserRecorder {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  async init(): Promise<void> {
    this.browser = await chromium.launch({
      headless: this.config.browser.headless,
    });

    this.page = await this.browser.newPage({
      viewport: this.config.browser.viewport,
      userAgent: this.config.browser.userAgent,
    });
  }

  async captureElement(url: string, selector: string): Promise<CaptureResult> {
    if (!this.page) {
      await this.init();
    }

    await this.page!.goto(url, { waitUntil: 'networkidle' });

    // Wait for element
    const element = await this.page!.waitForSelector(selector, { timeout: 10000 });
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }

    // Capture screenshot
    const screenshot = await element.screenshot();

    // Get bounding box
    const boundingBox = await element.boundingBox();
    if (!boundingBox) {
      throw new Error('Could not get bounding box');
    }

    // Extract HTML
    const html = await element.evaluate((el) => el.outerHTML);

    // Extract computed styles
    const styles = await this.extractStyles(element);

    // Detect animations
    const animations = await this.detectAnimations(element);

    return {
      screenshot,
      html,
      styles,
      boundingBox,
      animations,
      interactions: [],
    };
  }

  async recordInteraction(
    url: string,
    selector: string,
    duration: number
  ): Promise<CaptureResult> {
    if (!this.page) {
      await this.init();
    }

    await this.page!.goto(url, { waitUntil: 'networkidle' });

    const element = await this.page!.waitForSelector(selector, { timeout: 10000 });
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }

    const interactions: InteractionData[] = [];

    // Capture initial state
    const initialStyles = await this.getElementStyles(element);

    // Record hover interaction
    if (this.config.recorder.captureHover) {
      const beforeHover = await this.getElementStyles(element);
      await element.hover();
      await this.page!.waitForTimeout(300); // Wait for transition
      const afterHover = await this.getElementStyles(element);

      if (JSON.stringify(beforeHover) !== JSON.stringify(afterHover)) {
        interactions.push({
          type: 'hover',
          timestamp: Date.now(),
          element: selector,
          beforeStyles: beforeHover,
          afterStyles: afterHover,
        });
      }
    }

    // Record click interaction
    if (this.config.recorder.captureClick) {
      const beforeClick = await this.getElementStyles(element);
      await element.click();
      await this.page!.waitForTimeout(300);
      const afterClick = await this.getElementStyles(element);

      if (JSON.stringify(beforeClick) !== JSON.stringify(afterClick)) {
        interactions.push({
          type: 'click',
          timestamp: Date.now(),
          element: selector,
          beforeStyles: beforeClick,
          afterStyles: afterClick,
        });
      }
    }

    // Capture final screenshot
    const screenshot = await element.screenshot();
    const html = await element.evaluate((el) => el.outerHTML);
    const styles = await this.extractStyles(element);
    const animations = await this.detectAnimations(element);
    const boundingBox = await element.boundingBox();

    return {
      screenshot,
      html,
      styles,
      boundingBox: boundingBox!,
      animations,
      interactions,
    };
  }

  private async extractStyles(element: ElementHandle): Promise<ComputedStyleMap> {
    return await element.evaluate((el) => {
      const styles: Record<string, Record<string, string>> = {};

      function extractFromElement(element: Element, path: string) {
        const computed = window.getComputedStyle(element);
        const relevantProps = [
          'display', 'position', 'width', 'height', 'margin', 'padding',
          'background', 'background-color', 'background-image',
          'color', 'font-family', 'font-size', 'font-weight', 'line-height',
          'border', 'border-radius', 'box-shadow', 'text-shadow',
          'opacity', 'transform', 'transition', 'animation',
          'flex', 'flex-direction', 'justify-content', 'align-items', 'gap',
          'grid', 'grid-template-columns', 'grid-template-rows',
        ];

        const styleObj: Record<string, string> = {};
        for (const prop of relevantProps) {
          const value = computed.getPropertyValue(prop);
          if (value && value !== 'none' && value !== 'normal' && value !== 'auto') {
            styleObj[prop] = value;
          }
        }

        styles[path] = styleObj;

        // Recursively process children
        Array.from(element.children).forEach((child, index) => {
          extractFromElement(child, `${path} > :nth-child(${index + 1})`);
        });
      }

      extractFromElement(el, ':root');
      return styles;
    });
  }

  private async getElementStyles(element: ElementHandle): Promise<Record<string, string>> {
    return await element.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      const props = [
        'background-color', 'color', 'transform', 'opacity',
        'box-shadow', 'border-color', 'scale',
      ];

      const styles: Record<string, string> = {};
      for (const prop of props) {
        styles[prop] = computed.getPropertyValue(prop);
      }
      return styles;
    });
  }

  private async detectAnimations(element: ElementHandle): Promise<AnimationData[]> {
    return await element.evaluate((el) => {
      const animations: any[] = [];
      const computed = window.getComputedStyle(el);

      // Check for CSS transitions
      const transition = computed.getPropertyValue('transition');
      if (transition && transition !== 'none' && transition !== 'all 0s ease 0s') {
        const parts = transition.split(',').map(t => t.trim());
        for (const part of parts) {
          const match = part.match(/(\S+)\s+([\d.]+)s?\s*(\S*)/);
          if (match) {
            animations.push({
              type: 'css-transition',
              properties: [match[1]],
              duration: parseFloat(match[2]) * 1000,
              timing: match[3] || 'ease',
            });
          }
        }
      }

      // Check for CSS animations
      const animationName = computed.getPropertyValue('animation-name');
      if (animationName && animationName !== 'none') {
        const duration = parseFloat(computed.getPropertyValue('animation-duration')) * 1000;
        const timing = computed.getPropertyValue('animation-timing-function');

        animations.push({
          type: 'css-animation',
          properties: [animationName],
          duration,
          timing,
        });
      }

      // Check for Web Animations API
      const webAnimations = el.getAnimations();
      for (const anim of webAnimations) {
        if (anim instanceof CSSAnimation || anim instanceof CSSTransition) {
          continue; // Already captured above
        }

        const effect = anim.effect as KeyframeEffect;
        if (effect) {
          animations.push({
            type: 'js-animation',
            properties: [],
            duration: (effect.getTiming().duration as number) || 0,
            timing: (effect.getTiming().easing as string) || 'linear',
          });
        }
      }

      return animations;
    });
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }
}
