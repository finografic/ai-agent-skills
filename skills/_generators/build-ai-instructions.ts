#!/usr/bin/env npx tsx
/**
 * build-ai-instructions.ts
 *
 * Compiles skills from skills/ into platform-specific instruction files:
 * - _output/CLAUDE.md (Claude Code CLI)
 * - _output/.cursorrules (Cursor IDE)
 * - _output/copilot-instructions.md (GitHub Copilot)
 *
 * Usage:
 *   npx tsx skills/_generators/build-ai-instructions.ts
 *   npx tsx skills/_generators/build-ai-instructions.ts --watch
 *   npx tsx skills/_generators/build-ai-instructions.ts --platforms=cursor,copilot
 *   npx tsx skills/_generators/build-ai-instructions.ts --dry-run
 */

import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { watch } from 'node:fs';

import {
  type BuildConfig,
  type GeneratedOutput,
  discoverSkills,
  sortSkillsByDependency,
  generateClaudeCode,
  generateCursor,
  generateCopilot,
} from './lib.js';

// ============================================================================
// File Writing
// ============================================================================

function writeOutput(output: GeneratedOutput, config: BuildConfig): void {
  const outputPath = join(config.outputDir, output.filename);

  const dir = outputPath.substring(0, outputPath.lastIndexOf('/'));
  if (dir && !existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  if (config.dryRun) {
    console.log(`\n📄 [DRY RUN] Would write: ${outputPath}`);
    console.log(`   Size: ${output.content.length} bytes`);
    if (config.verbose) {
      console.log('   Preview (first 500 chars):');
      console.log('   ' + output.content.slice(0, 500).replace(/\n/g, '\n   '));
    }
    return;
  }

  writeFileSync(outputPath, output.content, 'utf-8');
  console.log(`✅ Generated: ${outputPath} (${output.content.length} bytes)`);
}

// ============================================================================
// Main Build Function
// ============================================================================

function build(config: BuildConfig): void {
  console.log('\n🔨 Building AI instruction files...\n');
  console.log(`   Skills directory: ${config.skillsDir}`);
  console.log(`   Output directory: ${config.outputDir}`);
  console.log(`   Platforms: ${[...config.platforms].join(', ')}`);
  console.log(`   Dry run: ${config.dryRun}`);
  console.log('');

  const skills = discoverSkills(config.skillsDir);

  if (skills.length === 0) {
    console.warn('⚠️  No skills found. Nothing to generate.');
    return;
  }

  console.log(`📚 Found ${skills.length} skill(s):`);
  for (const skill of skills) {
    const type = skill.frontmatter.type || 'atomic';
    console.log(`   - ${skill.frontmatter.name} [${type}] (${skill.sourceDir})`);
  }
  console.log('');

  const sortedSkills = sortSkillsByDependency(skills);

  const outputs: GeneratedOutput[] = [];

  if (config.platforms.has('claude-code')) {
    outputs.push(generateClaudeCode(sortedSkills, config));
  }
  if (config.platforms.has('cursor')) {
    outputs.push(generateCursor(sortedSkills, config));
  }
  if (config.platforms.has('copilot')) {
    outputs.push(generateCopilot(sortedSkills, config));
  }

  for (const output of outputs) {
    writeOutput(output, config);
  }

  console.log('\n✨ Build complete!\n');
}

// ============================================================================
// CLI
// ============================================================================

function main() {
  const scriptDir = new URL('.', import.meta.url).pathname;
  const defaultSkillsDir = join(scriptDir, '..');
  const defaultOutputDir = join(defaultSkillsDir, '_output');

  const { values } = parseArgs({
    options: {
      'skills-dir': { type: 'string', default: defaultSkillsDir },
      'output-dir': { type: 'string', default: defaultOutputDir },
      platforms: { type: 'string', default: 'claude-code,cursor,copilot' },
      'dry-run': { type: 'boolean', default: false },
      watch: { type: 'boolean', short: 'w', default: false },
      verbose: { type: 'boolean', short: 'v', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: true,
  });

  if (values.help) {
    console.log(`
Usage: npx tsx skills/_generators/build-ai-instructions.ts [options]

Options:
  --skills-dir <path>    Skills source directory (default: skills/)
  --output-dir <path>    Output directory (default: skills/_output/)
  --platforms <list>     Comma-separated: claude-code,cursor,copilot
  --dry-run              Preview changes without writing files
  -w, --watch            Watch for changes and rebuild
  -v, --verbose          Show detailed output
  -h, --help             Show this help message

Examples:
  npx tsx skills/_generators/build-ai-instructions.ts
  npx tsx skills/_generators/build-ai-instructions.ts --platforms=cursor,copilot
  npx tsx skills/_generators/build-ai-instructions.ts --dry-run --verbose
  npx tsx skills/_generators/build-ai-instructions.ts --watch
`);
    process.exit(0);
  }

  const config: BuildConfig = {
    skillsDir: values['skills-dir'] as string,
    outputDir: values['output-dir'] as string,
    platforms: new Set(
      (values.platforms as string).split(',').map((p) =>
        p.trim()
      ) as ('claude-code' | 'cursor' | 'copilot')[],
    ),
    dryRun: values['dry-run'] as boolean,
    watch: values.watch as boolean,
    verbose: values.verbose as boolean,
  };

  build(config);

  if (config.watch) {
    console.log(`👀 Watching ${config.skillsDir} for changes...\n`);

    let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

    watch(config.skillsDir, { recursive: true }, (eventType, filename) => {
      if (!filename?.endsWith('.skill.md')) return;

      if (debounceTimeout) clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => {
        console.log(`\n📝 Change detected: ${filename}`);
        build(config);
      }, 100);
    });
  }
}

main();
