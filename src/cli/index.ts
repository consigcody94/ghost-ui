#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs/promises';
import * as path from 'path';
import { loadConfig, defineConfig } from '../core/config.js';
import { BrowserRecorder } from '../recorder/browser-recorder.js';
import { VisionAnalyzer } from '../analyzer/vision-analyzer.js';
import { ReactGenerator } from '../generators/react-generator.js';

const program = new Command();

program
  .name('ghost-ui')
  .description('Capture any website UI and generate production-ready components')
  .version('0.1.0');

program
  .command('capture <url>')
  .description('Capture a UI element from a website')
  .requiredOption('-s, --selector <selector>', 'CSS selector for the element to capture')
  .option('-o, --output <file>', 'Output filename')
  .option('-f, --framework <framework>', 'Output framework (react, vue, svelte, vanilla)')
  .option('--styling <styling>', 'Styling approach (tailwind, css-modules, styled-components)')
  .action(async (url, options) => {
    const spinner = ora('Loading configuration...').start();

    try {
      const config = await loadConfig();

      // Override config with CLI options
      if (options.framework) {
        config.output.framework = options.framework;
      }
      if (options.styling) {
        config.output.styling = options.styling;
      }

      spinner.text = 'Starting browser...';
      const recorder = new BrowserRecorder(config);
      await recorder.init();

      spinner.text = `Capturing element: ${options.selector}`;
      const capture = await recorder.captureElement(url, options.selector);

      spinner.text = 'Analyzing with AI...';
      const analyzer = new VisionAnalyzer(config);
      const analysis = await analyzer.analyze(capture);

      spinner.text = 'Generating component...';
      let component;

      if (config.output.framework === 'react') {
        const generator = new ReactGenerator(config);
        component = generator.generate(analysis);
      } else {
        spinner.fail(`Framework ${config.output.framework} not yet supported`);
        await recorder.close();
        return;
      }

      // Determine output filename
      const outputFile = options.output || component.filename;
      const outputPath = path.resolve(config.output.outputDir, outputFile);

      // Ensure output directory exists
      await fs.mkdir(path.dirname(outputPath), { recursive: true });

      // Write component
      await fs.writeFile(outputPath, component.code);

      // Write styles if applicable
      if (component.styles) {
        const stylesPath = outputPath.replace(/\.(tsx?|jsx?)$/, '.module.css');
        await fs.writeFile(stylesPath, component.styles);
      }

      await recorder.close();

      spinner.succeed(`Component saved to ${outputPath}`);

      // Show dependencies
      if (component.dependencies.length > 0) {
        console.log(chalk.blue('\nRequired dependencies:'));
        console.log(chalk.gray(`  npm install ${component.dependencies.join(' ')}`));
      }

      // Show preview
      console.log(chalk.blue('\nGenerated component preview:'));
      console.log(chalk.gray('─'.repeat(50)));
      const preview = component.code.split('\n').slice(0, 20).join('\n');
      console.log(chalk.white(preview));
      if (component.code.split('\n').length > 20) {
        console.log(chalk.gray('  ... (truncated)'));
      }
    } catch (error) {
      spinner.fail('Capture failed');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command('record <url>')
  .description('Record an interaction and generate an animated component')
  .requiredOption('-s, --selector <selector>', 'CSS selector for the element')
  .option('-d, --duration <duration>', 'Recording duration (e.g., 5s)', '5s')
  .option('-o, --output <file>', 'Output filename')
  .option('--scroll', 'Capture scroll interactions')
  .action(async (url, options) => {
    const spinner = ora('Loading configuration...').start();

    try {
      const config = await loadConfig();

      // Parse duration
      const durationMatch = options.duration.match(/^(\d+)(s|ms)?$/);
      let duration = 5000;
      if (durationMatch) {
        const value = parseInt(durationMatch[1]);
        const unit = durationMatch[2] || 's';
        duration = unit === 's' ? value * 1000 : value;
      }

      spinner.text = 'Starting browser...';
      const recorder = new BrowserRecorder(config);
      await recorder.init();

      spinner.text = `Recording interaction (${duration}ms)...`;
      const capture = await recorder.recordInteraction(url, options.selector, duration);

      spinner.text = 'Analyzing with AI...';
      const analyzer = new VisionAnalyzer(config);
      const analysis = await analyzer.analyze(capture);

      spinner.text = 'Generating animated component...';
      const generator = new ReactGenerator(config);
      const component = generator.generate(analysis);

      const outputFile = options.output || component.filename;
      const outputPath = path.resolve(config.output.outputDir, outputFile);

      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, component.code);

      await recorder.close();

      spinner.succeed(`Animated component saved to ${outputPath}`);

      console.log(chalk.blue('\nDetected interactions:'));
      for (const interaction of capture.interactions) {
        console.log(chalk.gray(`  - ${interaction.type} on ${interaction.element}`));
      }

      if (component.dependencies.length > 0) {
        console.log(chalk.blue('\nRequired dependencies:'));
        console.log(chalk.gray(`  npm install ${component.dependencies.join(' ')}`));
      }
    } catch (error) {
      spinner.fail('Recording failed');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command('interactive <url>')
  .description('Open interactive mode to select elements visually')
  .action(async (url) => {
    const spinner = ora('Starting interactive mode...').start();

    try {
      const config = await loadConfig();

      // Override to non-headless for interactive
      config.browser.headless = false;

      const recorder = new BrowserRecorder(config);
      await recorder.init();

      spinner.succeed('Browser opened. Select elements in the browser window.');
      console.log(chalk.blue('\nInstructions:'));
      console.log(chalk.gray('  1. Navigate to the element you want to capture'));
      console.log(chalk.gray('  2. Open DevTools and find the CSS selector'));
      console.log(chalk.gray('  3. Run: ghost-ui capture <url> --selector "<selector>"'));
      console.log(chalk.gray('\nPress Ctrl+C to close the browser.'));

      // Keep the process running
      process.on('SIGINT', async () => {
        console.log(chalk.gray('\n\nClosing browser...'));
        await recorder.close();
        process.exit(0);
      });

      // Prevent the process from exiting
      await new Promise(() => {});
    } catch (error) {
      spinner.fail('Interactive mode failed');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command('from-image <image>')
  .description('Generate a component from a screenshot image')
  .option('-o, --output <file>', 'Output filename')
  .option('-n, --name <name>', 'Component name')
  .action(async (imagePath, options) => {
    const spinner = ora('Loading image...').start();

    try {
      const config = await loadConfig();

      // Read image
      const imageBuffer = await fs.readFile(imagePath);

      spinner.text = 'Analyzing image with AI...';
      const analyzer = new VisionAnalyzer(config);

      // Create a minimal capture result
      const capture = {
        screenshot: imageBuffer,
        html: '',
        styles: {},
        boundingBox: { x: 0, y: 0, width: 0, height: 0 },
        animations: [],
        interactions: [],
      };

      const analysis = await analyzer.analyze(capture);

      // Override name if provided
      if (options.name) {
        analysis.suggestedName = options.name;
      }

      spinner.text = 'Generating component...';
      const generator = new ReactGenerator(config);
      const component = generator.generate(analysis);

      const outputFile = options.output || component.filename;
      const outputPath = path.resolve(config.output.outputDir, outputFile);

      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, component.code);

      spinner.succeed(`Component saved to ${outputPath}`);
    } catch (error) {
      spinner.fail('Image processing failed');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize Ghost-UI configuration')
  .action(async () => {
    const spinner = ora('Creating configuration...').start();

    const configContent = `import { defineConfig } from 'ghost-ui';

export default defineConfig({
  output: {
    framework: 'react',
    styling: 'tailwind',
    animation: 'framer-motion',
    typescript: true,
    outputDir: './components',
  },

  ai: {
    provider: 'openai',
    model: 'gpt-4o',
    creativity: 0.3,
  },

  component: {
    extractColors: true,
    useSemanticHTML: true,
    addA11y: true,
    responsive: true,
  },

  recorder: {
    captureHover: true,
    captureClick: true,
    captureScroll: true,
    maxDuration: 10000,
  },
});
`;

    try {
      await fs.writeFile('ghost-ui.config.ts', configContent);
      spinner.succeed('Created ghost-ui.config.ts');
      console.log(chalk.gray('\nEdit this file to customize Ghost-UI for your project.'));
    } catch (error) {
      spinner.fail('Failed to create configuration');
      console.error(error);
      process.exit(1);
    }
  });

program.parse();
