// Ghost-UI - Capture any website's UI and generate components

export { defineConfig, loadConfig, type Config } from './core/config.js';
export { BrowserRecorder, type CaptureResult, type AnimationData, type InteractionData } from './recorder/browser-recorder.js';
export { VisionAnalyzer, type AnalysisResult, type ComponentNode, type AnimationSuggestion } from './analyzer/vision-analyzer.js';
export { ReactGenerator, type GeneratedComponent } from './generators/react-generator.js';

import { loadConfig, Config } from './core/config.js';
import { BrowserRecorder, CaptureResult } from './recorder/browser-recorder.js';
import { VisionAnalyzer, AnalysisResult } from './analyzer/vision-analyzer.js';
import { ReactGenerator, GeneratedComponent } from './generators/react-generator.js';

export interface CaptureOptions {
  url: string;
  selector: string;
}

export interface RecordOptions extends CaptureOptions {
  duration?: number;
}

export class GhostUI {
  private config: Config;
  private recorder: BrowserRecorder;
  private analyzer: VisionAnalyzer;

  constructor(config?: Partial<Config>) {
    this.config = config ? { ...loadConfig.prototype, ...config } as Config : loadConfig.prototype;
    this.recorder = new BrowserRecorder(this.config);
    this.analyzer = new VisionAnalyzer(this.config);
  }

  async init(): Promise<void> {
    await this.recorder.init();
  }

  async capture(options: CaptureOptions): Promise<GeneratedComponent> {
    const capture = await this.recorder.captureElement(options.url, options.selector);
    const analysis = await this.analyzer.analyze(capture);

    const generator = new ReactGenerator(this.config);
    return generator.generate(analysis);
  }

  async record(options: RecordOptions): Promise<GeneratedComponent> {
    const duration = options.duration || 5000;
    const capture = await this.recorder.recordInteraction(options.url, options.selector, duration);
    const analysis = await this.analyzer.analyze(capture);

    const generator = new ReactGenerator(this.config);
    return generator.generate(analysis);
  }

  async close(): Promise<void> {
    await this.recorder.close();
  }
}

export default GhostUI;
