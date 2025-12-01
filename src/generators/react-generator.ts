import { Config } from '../core/config.js';
import { AnalysisResult, ComponentNode, AnimationSuggestion } from '../analyzer/vision-analyzer.js';

export interface GeneratedComponent {
  code: string;
  styles?: string;
  filename: string;
  dependencies: string[];
}

export class ReactGenerator {
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  generate(analysis: AnalysisResult): GeneratedComponent {
    const componentName = analysis.suggestedName;
    const useTypeScript = this.config.output.typescript;
    const ext = useTypeScript ? 'tsx' : 'jsx';

    const imports = this.generateImports(analysis);
    const componentCode = this.generateComponent(analysis, componentName);
    const styles = this.generateStyles(analysis);

    const code = `${imports}

${componentCode}
`;

    const dependencies = this.getDependencies(analysis);

    return {
      code,
      styles: this.config.output.styling === 'css-modules' ? styles : undefined,
      filename: `${componentName}.${ext}`,
      dependencies,
    };
  }

  private generateImports(analysis: AnalysisResult): string {
    const imports: string[] = [];

    // React import
    if (this.config.output.typescript) {
      imports.push(`import React from 'react';`);
    }

    // Animation library
    if (analysis.animations.length > 0) {
      if (this.config.output.animation === 'framer-motion') {
        imports.push(`import { motion } from 'framer-motion';`);
      } else if (this.config.output.animation === 'gsap') {
        imports.push(`import { gsap } from 'gsap';`);
        imports.push(`import { useGSAP } from '@gsap/react';`);
      }
    }

    // Styling imports
    if (this.config.output.styling === 'css-modules') {
      imports.push(`import styles from './${analysis.suggestedName}.module.css';`);
    } else if (this.config.output.styling === 'styled-components') {
      imports.push(`import styled from 'styled-components';`);
    }

    return imports.join('\n');
  }

  private generateComponent(analysis: AnalysisResult, name: string): string {
    const propsType = this.config.output.typescript
      ? `\ninterface ${name}Props {\n  className?: string;\n}\n`
      : '';

    const propsArg = this.config.output.typescript
      ? `{ className }: ${name}Props`
      : '{ className }';

    const jsx = this.generateJSX(analysis.componentStructure, analysis);

    return `${propsType}
export function ${name}(${propsArg}) {
  return (
    ${jsx}
  );
}

export default ${name};`;
  }

  private generateJSX(node: ComponentNode, analysis: AnalysisResult, depth: number = 0): string {
    const indent = '    '.repeat(depth);
    const childIndent = '    '.repeat(depth + 1);

    // Determine the tag to use
    let tag = node.tag || 'div';
    const hasAnimation = analysis.animations.some(a => a.trigger === 'mount' || a.trigger === 'hover');

    if (hasAnimation && this.config.output.animation === 'framer-motion') {
      tag = `motion.${tag}`;
    }

    // Build className
    let className = this.buildClassName(node, analysis);

    // Build props
    const props: string[] = [];
    if (className) {
      props.push(`className="${className}"`);
    }

    // Add animation props for framer-motion
    if (hasAnimation && this.config.output.animation === 'framer-motion') {
      const mountAnim = analysis.animations.find(a => a.trigger === 'mount');
      const hoverAnim = analysis.animations.find(a => a.trigger === 'hover');

      if (mountAnim) {
        props.push(this.generateFramerMotionProps(mountAnim));
      }
      if (hoverAnim) {
        props.push(this.generateFramerHoverProps(hoverAnim));
      }
    }

    // Add accessibility props
    if (node.props) {
      for (const [key, value] of Object.entries(node.props)) {
        props.push(`${key}="${value}"`);
      }
    }

    // Generate children
    const children = node.children || [];
    const hasTextContent = node.text && node.text.trim();
    const hasChildren = children.length > 0 || hasTextContent;

    if (!hasChildren) {
      return `${indent}<${tag}${props.length ? ' ' + props.join(' ') : ''} />`;
    }

    const childrenJSX = children
      .map(child => this.generateJSX(child, analysis, depth + 1))
      .join('\n');

    const textContent = hasTextContent ? `${childIndent}${node.text}` : '';
    const allContent = [textContent, childrenJSX].filter(Boolean).join('\n');

    return `${indent}<${tag}${props.length ? ' ' + props.join('\n' + indent + '  ') : ''}>
${allContent}
${indent}</${tag.replace('motion.', '')}>`;
  }

  private buildClassName(node: ComponentNode, analysis: AnalysisResult): string {
    if (this.config.output.styling === 'tailwind') {
      return this.stylesToTailwind(node.styles || {});
    } else if (this.config.output.styling === 'css-modules') {
      return `\${styles.${this.camelCase(node.className || 'container')}}`;
    }
    return node.className || '';
  }

  private stylesToTailwind(styles: Record<string, string>): string {
    const classes: string[] = [];
    const mapping: Record<string, (v: string) => string> = {
      'display': (v) => v === 'flex' ? 'flex' : v === 'grid' ? 'grid' : v === 'block' ? 'block' : '',
      'flex-direction': (v) => v === 'column' ? 'flex-col' : v === 'row' ? 'flex-row' : '',
      'justify-content': (v) => {
        const map: Record<string, string> = {
          'center': 'justify-center',
          'flex-start': 'justify-start',
          'flex-end': 'justify-end',
          'space-between': 'justify-between',
          'space-around': 'justify-around',
        };
        return map[v] || '';
      },
      'align-items': (v) => {
        const map: Record<string, string> = {
          'center': 'items-center',
          'flex-start': 'items-start',
          'flex-end': 'items-end',
          'stretch': 'items-stretch',
        };
        return map[v] || '';
      },
      'gap': (v) => `gap-${this.pxToTailwind(v)}`,
      'padding': (v) => `p-${this.pxToTailwind(v)}`,
      'margin': (v) => `m-${this.pxToTailwind(v)}`,
      'border-radius': (v) => {
        if (v === '9999px' || v === '50%') return 'rounded-full';
        return `rounded-${this.pxToTailwind(v)}`;
      },
      'font-weight': (v) => {
        const map: Record<string, string> = {
          '400': 'font-normal',
          '500': 'font-medium',
          '600': 'font-semibold',
          '700': 'font-bold',
        };
        return map[v] || '';
      },
    };

    for (const [prop, value] of Object.entries(styles)) {
      const converter = mapping[prop];
      if (converter) {
        const className = converter(value);
        if (className) classes.push(className);
      }
    }

    return classes.join(' ');
  }

  private pxToTailwind(value: string): string {
    const px = parseInt(value);
    if (isNaN(px)) return '0';

    const scale: Record<number, string> = {
      0: '0', 1: 'px', 2: '0.5', 4: '1', 6: '1.5', 8: '2',
      10: '2.5', 12: '3', 14: '3.5', 16: '4', 20: '5',
      24: '6', 28: '7', 32: '8', 36: '9', 40: '10',
      44: '11', 48: '12', 56: '14', 64: '16', 80: '20',
      96: '24', 112: '28', 128: '32',
    };

    // Find closest value
    const closest = Object.keys(scale)
      .map(Number)
      .reduce((prev, curr) =>
        Math.abs(curr - px) < Math.abs(prev - px) ? curr : prev
      );

    return scale[closest] || String(Math.round(px / 4));
  }

  private generateFramerMotionProps(anim: AnimationSuggestion): string {
    const initial: Record<string, string | number> = {};
    const animate: Record<string, string | number> = {};

    for (const [prop, values] of Object.entries(anim.properties)) {
      initial[prop] = this.parseAnimValue(values.from);
      animate[prop] = this.parseAnimValue(values.to);
    }

    return `
      initial={${JSON.stringify(initial)}}
      animate={${JSON.stringify(animate)}}
      transition={{ duration: ${anim.duration / 1000}, ease: "${anim.easing}" }}`;
  }

  private generateFramerHoverProps(anim: AnimationSuggestion): string {
    const whileHover: Record<string, string | number> = {};

    for (const [prop, values] of Object.entries(anim.properties)) {
      whileHover[prop] = this.parseAnimValue(values.to);
    }

    return `whileHover={${JSON.stringify(whileHover)}}`;
  }

  private parseAnimValue(value: string): string | number {
    const num = parseFloat(value);
    if (!isNaN(num) && String(num) === value) {
      return num;
    }
    return value;
  }

  private generateStyles(analysis: AnalysisResult): string {
    if (this.config.output.styling !== 'css-modules') {
      return '';
    }

    const styles: string[] = [
      `:root {`,
      `  --color-primary: ${analysis.colors.primary};`,
      `  --color-secondary: ${analysis.colors.secondary};`,
      `  --color-background: ${analysis.colors.background};`,
      `  --color-text: ${analysis.colors.text};`,
      `}`,
      '',
    ];

    // Generate class styles from component structure
    this.generateStylesFromNode(analysis.componentStructure, styles);

    return styles.join('\n');
  }

  private generateStylesFromNode(node: ComponentNode, styles: string[], depth: number = 0): void {
    if (node.className && node.styles) {
      styles.push(`.${this.camelCase(node.className)} {`);
      for (const [prop, value] of Object.entries(node.styles)) {
        styles.push(`  ${prop}: ${value};`);
      }
      styles.push('}');
      styles.push('');
    }

    for (const child of node.children || []) {
      this.generateStylesFromNode(child, styles, depth + 1);
    }
  }

  private camelCase(str: string): string {
    return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
  }

  private getDependencies(analysis: AnalysisResult): string[] {
    const deps: string[] = [];

    if (analysis.animations.length > 0) {
      if (this.config.output.animation === 'framer-motion') {
        deps.push('framer-motion');
      } else if (this.config.output.animation === 'gsap') {
        deps.push('gsap', '@gsap/react');
      }
    }

    if (this.config.output.styling === 'styled-components') {
      deps.push('styled-components');
    }

    return deps;
  }
}
