#!/usr/bin/env npx tsx
/**
 * validate-skills.ts
 *
 * Validates all .skill.md files against the schema:
 * - Required frontmatter fields (name, description)
 * - Field types and constraints
 * - Dependency references exist
 * - File placement matches type
 *
 * Usage:
 *   npx tsx skills/_generators/validate-skills.ts
 *   npx tsx skills/_generators/validate-skills.ts --verbose
 */

import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { discoverSkillsForValidation, validateSkill } from './lib.js';

// ============================================================================
// Main
// ============================================================================

function main() {
  const scriptDir = new URL('.', import.meta.url).pathname;
  const defaultSkillsDir = join(scriptDir, '..');

  const { values } = parseArgs({
    options: {
      'skills-dir': { type: 'string', default: defaultSkillsDir },
      verbose: { type: 'boolean', short: 'v', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: true,
  });

  if (values.help) {
    console.log(`
Usage: npx tsx skills/_generators/validate-skills.ts [options]

Options:
  --skills-dir <path>    Skills directory (default: skills/)
  -v, --verbose          Show passing checks too
  -h, --help             Show this help
`);
    process.exit(0);
  }

  const skillsDir = values['skills-dir'] as string;
  const verbose = values.verbose as boolean;

  console.log(`\n🔍 Validating skills in ${skillsDir}\n`);

  const skills = discoverSkillsForValidation(skillsDir);

  if (skills.length === 0) {
    console.warn('⚠️  No .skill.md files found.');
    process.exit(1);
  }

  console.log(`📚 Found ${skills.length} skill(s):\n`);

  const allSkillNames = new Set(skills.map((s) => s.frontmatter.name as string).filter(Boolean));
  let totalErrors = 0;
  let totalWarnings = 0;

  for (const skill of skills) {
    const errors = validateSkill(skill, allSkillNames);
    const errs = errors.filter((e) => e.severity === 'error');
    const warns = errors.filter((e) => e.severity === 'warning');

    totalErrors += errs.length;
    totalWarnings += warns.length;

    if (errors.length === 0) {
      if (verbose) {
        console.log(`   ✅ ${skill.relativePath} (${skill.frontmatter.name})`);
      }
    } else {
      console.log(
        `   ${errs.length > 0 ? '❌' : '⚠️'}  ${skill.relativePath} (${
          skill.frontmatter.name || 'unnamed'
        })`,
      );
      for (const err of errors) {
        const icon = err.severity === 'error' ? '     ❌' : '     ⚠️';
        console.log(`${icon} ${err.field}: ${err.message}`);
      }
    }
  }

  console.log(`\n${'─'.repeat(50)}`);
  console.log(
    `   Skills: ${skills.length}  |  Errors: ${totalErrors}  |  Warnings: ${totalWarnings}`,
  );
  console.log(`${'─'.repeat(50)}\n`);

  if (totalErrors > 0) {
    console.error('❌ Validation failed.\n');
    process.exit(1);
  }

  console.log('✅ All skills valid!\n');
}

main();
