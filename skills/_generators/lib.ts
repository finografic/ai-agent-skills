/**
 * lib.ts — Shared functions for skills generators and validators.
 *
 * Extracted for testability and deduplication.
 * Both build-ai-instructions.ts and validate-skills.ts import from here.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';

// ============================================================================
// Types
// ============================================================================

export interface SkillFrontmatter {
  name: string;
  description: string;
  version?: string;
  type?: 'control' | 'atomic' | 'orchestrator';
  triggers?: string[];
  platforms?: ('claude-code' | 'cursor' | 'copilot')[];
  'depends-on'?: string[];
  tags?: string[];
}

export interface ParsedSkill {
  frontmatter: SkillFrontmatter;
  content: string;
  path: string;
  sourceDir: string;
}

export interface DiscoveredSkill {
  path: string;
  relativePath: string;
  frontmatter: Record<string, unknown>;
  content: string;
  lineCount: number;
}

export interface ValidationError {
  file: string;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface BuildConfig {
  skillsDir: string;
  outputDir: string;
  platforms: Set<'claude-code' | 'cursor' | 'copilot'>;
  dryRun: boolean;
  watch: boolean;
  verbose: boolean;
}

export interface GeneratedOutput {
  platform: string;
  filename: string;
  content: string;
}

// ============================================================================
// YAML Frontmatter Parser (minimal, no external deps)
// ============================================================================

export function parseFrontmatter(
  fileContent: string,
): { frontmatter: Record<string, unknown>; content: string } {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = fileContent.match(frontmatterRegex);

  if (!match) {
    return { frontmatter: {}, content: fileContent };
  }

  const [, yamlContent, markdownContent] = match;
  const frontmatter: Record<string, unknown> = {};

  const lines = yamlContent.split('\n');
  let currentKey: string | null = null;
  let currentArray: string[] | null = null;
  let multilineValue = '';
  let inMultiline = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Handle multiline scalar (>)
    if (inMultiline) {
      if (line.startsWith('  ')) {
        multilineValue += (multilineValue ? ' ' : '') + trimmed;
        continue;
      } else {
        if (currentKey) frontmatter[currentKey] = multilineValue;
        inMultiline = false;
        multilineValue = '';
      }
    }

    // Check for array item
    if (trimmed.startsWith('- ') && currentKey) {
      const value = trimmed.slice(2).trim();
      if (!currentArray) {
        currentArray = [];
        frontmatter[currentKey] = currentArray;
      }
      currentArray.push(value);
      continue;
    }

    // Check for key: value pair
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      const key = trimmed.slice(0, colonIndex).trim();
      const value = trimmed.slice(colonIndex + 1).trim();

      currentKey = key;
      currentArray = null;

      if (value === '>') {
        inMultiline = true;
        multilineValue = '';
      } else if (value === '[]') {
        frontmatter[key] = [];
        currentArray = frontmatter[key] as string[];
      } else if (value) {
        frontmatter[key] = value;
      }
    }
  }

  // Flush remaining multiline
  if (inMultiline && currentKey) {
    frontmatter[currentKey] = multilineValue;
  }

  return { frontmatter, content: markdownContent.trim() };
}

// ============================================================================
// Skill Discovery
// ============================================================================

export const SKIP_DIRS = new Set(['_meta', '_generators', '_output', 'node_modules', '__tests__']);

export function discoverSkills(skillsDir: string): ParsedSkill[] {
  const skills: ParsedSkill[] = [];

  if (!existsSync(skillsDir)) {
    return skills;
  }

  function scanDir(dir: string) {
    const entries = readdirSync(dir);

    for (const entry of entries) {
      const fullPath = join(dir, entry);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        if (!SKIP_DIRS.has(entry) && !entry.startsWith('.')) {
          scanDir(fullPath);
        }
        continue;
      }

      if (!entry.endsWith('.skill.md')) continue;

      try {
        const fileContent = readFileSync(fullPath, 'utf-8');
        const { frontmatter, content } = parseFrontmatter(fileContent);

        if (!frontmatter.name || !frontmatter.description) {
          continue;
        }

        skills.push({
          frontmatter: frontmatter as SkillFrontmatter,
          content,
          path: fullPath,
          sourceDir: relative(skillsDir, dir) || '.',
        });
      } catch {
        // Skip unparseable files
      }
    }
  }

  scanDir(skillsDir);
  return skills;
}

export function discoverSkillsForValidation(skillsDir: string): DiscoveredSkill[] {
  const skills: DiscoveredSkill[] = [];

  if (!existsSync(skillsDir)) return skills;

  function scanDir(dir: string) {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const fullPath = join(dir, entry);
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        if (!SKIP_DIRS.has(entry) && !entry.startsWith('.')) scanDir(fullPath);
        continue;
      }
      if (!entry.endsWith('.skill.md')) continue;

      const fileContent = readFileSync(fullPath, 'utf-8');
      const { frontmatter, content } = parseFrontmatter(fileContent);
      skills.push({
        path: fullPath,
        relativePath: relative(skillsDir, fullPath),
        frontmatter,
        content,
        lineCount: fileContent.split('\n').length,
      });
    }
  }

  scanDir(skillsDir);
  return skills;
}

// ============================================================================
// Dependency Sorting
// ============================================================================

export function sortSkillsByDependency(skills: ParsedSkill[]): ParsedSkill[] {
  const skillMap = new Map(skills.map((s) => [s.frontmatter.name, s]));
  const sorted: ParsedSkill[] = [];
  const visited = new Set<string>();
  const visiting = new Set<string>();

  function visit(skill: ParsedSkill) {
    const name = skill.frontmatter.name;
    if (visited.has(name)) return;
    if (visiting.has(name)) {
      return; // Circular dependency
    }

    visiting.add(name);

    const deps = skill.frontmatter['depends-on'] || [];
    for (const dep of deps) {
      const depSkill = skillMap.get(dep);
      if (depSkill) visit(depSkill);
    }

    visiting.delete(name);
    visited.add(name);
    sorted.push(skill);
  }

  // Control skills first
  const controlSkills = skills.filter((s) => s.frontmatter.type === 'control');
  const otherSkills = skills.filter((s) => s.frontmatter.type !== 'control');

  for (const skill of controlSkills) visit(skill);
  for (const skill of otherSkills) visit(skill);

  return sorted;
}

// ============================================================================
// Content Transformers
// ============================================================================

export function formatTitle(name: string): string {
  return name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function condenseForCursor(content: string): string {
  const lines = content.split('\n');
  const condensed: string[] = [];
  let inCodeBlock = false;
  let codeBlockLines = 0;

  for (const line of lines) {
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      if (inCodeBlock) {
        codeBlockLines = 0;
        condensed.push(line);
      } else if (codeBlockLines <= 15) {
        condensed.push(line);
      } else {
        condensed.push('# ... (truncated)');
        condensed.push(line);
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines++;
      if (codeBlockLines <= 15) {
        condensed.push(line);
      }
    } else {
      if (
        line.startsWith('#') || line.startsWith('-') || line.startsWith('*') || line.startsWith('|')
        || line.trim() === ''
      ) {
        condensed.push(line);
      } else if (line.length < 100) {
        condensed.push(line);
      }
    }
  }

  return condensed.join('\n');
}

export function condenseForCopilot(content: string): string {
  const lines = content.split('\n');
  const condensed: string[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      condensed.push(line);
      continue;
    }

    if (inCodeBlock) {
      condensed.push(line);
    } else {
      if (
        line.startsWith('#') || line.startsWith('-') || line.startsWith('*') || line.startsWith('|')
        || line.trim() === ''
      ) {
        condensed.push(line);
      } else if (line.match(/^\d+\./)) {
        condensed.push(line);
      } else if (line.length > 0 && line.length < 120) {
        condensed.push(line);
      }
    }
  }

  return condensed.join('\n');
}

// ============================================================================
// Validation
// ============================================================================

export const VALID_TYPES = new Set(['control', 'atomic', 'orchestrator']);
export const VALID_PLATFORMS = new Set(['claude-code', 'cursor', 'copilot']);
export const KEBAB_CASE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export function validateSkill(
  skill: DiscoveredSkill,
  allSkillNames: Set<string>,
): ValidationError[] {
  const errors: ValidationError[] = [];
  const fm = skill.frontmatter;
  const file = skill.relativePath;

  // Required: name
  if (!fm.name) {
    errors.push({ file, field: 'name', message: 'Missing required field', severity: 'error' });
  } else if (typeof fm.name !== 'string') {
    errors.push({ file, field: 'name', message: 'Must be a string', severity: 'error' });
  } else if (!KEBAB_CASE.test(fm.name as string)) {
    errors.push({
      file,
      field: 'name',
      message: `Must be kebab-case, got "${fm.name}"`,
      severity: 'warning',
    });
  }

  // Required: description
  if (!fm.description) {
    errors.push({
      file,
      field: 'description',
      message: 'Missing required field',
      severity: 'error',
    });
  } else if (typeof fm.description !== 'string') {
    errors.push({ file, field: 'description', message: 'Must be a string', severity: 'error' });
  } else if ((fm.description as string).length > 200) {
    errors.push({
      file,
      field: 'description',
      message: `Exceeds 200 chars (${(fm.description as string).length})`,
      severity: 'warning',
    });
  }

  // Optional: type
  if (fm.type && !VALID_TYPES.has(fm.type as string)) {
    errors.push({
      file,
      field: 'type',
      message: `Invalid type "${fm.type}". Must be: ${[...VALID_TYPES].join(', ')}`,
      severity: 'error',
    });
  }

  // Check file placement matches type
  const dir = dirname(skill.relativePath);
  const type = fm.type as string || 'atomic';
  if (type === 'atomic' && dir !== 'atomic') {
    errors.push({
      file,
      field: 'type',
      message: `Type is "atomic" but file is in "${dir}/" (expected atomic/)`,
      severity: 'warning',
    });
  }
  if (type === 'orchestrator' && dir !== 'orchestrator') {
    errors.push({
      file,
      field: 'type',
      message: `Type is "orchestrator" but file is in "${dir}/" (expected orchestrator/)`,
      severity: 'warning',
    });
  }
  if (type === 'control' && dir !== '.') {
    errors.push({
      file,
      field: 'type',
      message: `Type is "control" but file is not at skills/ root`,
      severity: 'warning',
    });
  }

  // Optional: version (semver-ish)
  if (fm.version && !/^\d+\.\d+\.\d+$/.test(fm.version as string)) {
    errors.push({
      file,
      field: 'version',
      message: `Should be semver format (x.y.z), got "${fm.version}"`,
      severity: 'warning',
    });
  }

  // Optional: platforms
  if (fm.platforms && Array.isArray(fm.platforms)) {
    for (const p of fm.platforms as string[]) {
      if (!VALID_PLATFORMS.has(p)) {
        errors.push({
          file,
          field: 'platforms',
          message: `Invalid platform "${p}". Must be: ${[...VALID_PLATFORMS].join(', ')}`,
          severity: 'error',
        });
      }
    }
  }

  // Optional: depends-on
  if (fm['depends-on'] && Array.isArray(fm['depends-on'])) {
    for (const dep of fm['depends-on'] as string[]) {
      if (!allSkillNames.has(dep)) {
        errors.push({
          file,
          field: 'depends-on',
          message: `References unknown skill "${dep}"`,
          severity: 'error',
        });
      }
    }
  }

  // Content length warning
  if (skill.lineCount > 500) {
    errors.push({
      file,
      field: 'content',
      message: `${skill.lineCount} lines exceeds recommended 500-line limit`,
      severity: 'warning',
    });
  }

  return errors;
}

// ============================================================================
// Platform Generators
// ============================================================================

export function generateClaudeCode(skills: ParsedSkill[], config: BuildConfig): GeneratedOutput {
  const sections: string[] = [];

  sections.push(`# Project Intelligence

> Auto-generated from skills/ — DO NOT EDIT DIRECTLY
> Generated: ${new Date().toISOString()}
> Source: ${config.skillsDir}

This file captures project-specific patterns, conventions, and intelligence
that help Claude Code understand and work effectively with this codebase.
`);

  const filteredSkills = skills.filter(
    (s) => !s.frontmatter.platforms || s.frontmatter.platforms.includes('claude-code'),
  );

  for (const skill of filteredSkills) {
    sections.push(`## ${formatTitle(skill.frontmatter.name)}

${skill.frontmatter.description}

${skill.content}
`);
  }

  sections.push(`---

## Skills Index

| Skill | Type | Description | Triggers |
|-------|------|-------------|----------|
${
    filteredSkills
      .map(
        (s) =>
          `| ${s.frontmatter.name} | ${s.frontmatter.type || 'atomic'} | ${
            s.frontmatter.description.slice(0, 50)
          }${s.frontmatter.description.length > 50 ? '...' : ''} | ${
            (s.frontmatter.triggers || []).join(', ') || '-'
          } |`,
      )
      .join('\n')
  }
`);

  return {
    platform: 'claude-code',
    filename: 'CLAUDE.md',
    content: sections.join('\n'),
  };
}

export function generateCursor(skills: ParsedSkill[], config: BuildConfig): GeneratedOutput {
  const sections: string[] = [];

  sections.push(`# Cursor Rules
# Auto-generated from skills/ — DO NOT EDIT DIRECTLY
# Generated: ${new Date().toISOString()}

`);

  const filteredSkills = skills.filter(
    (s) => !s.frontmatter.platforms || s.frontmatter.platforms.includes('cursor'),
  );

  for (const skill of filteredSkills) {
    sections.push(`## ${formatTitle(skill.frontmatter.name)}
${skill.frontmatter.description}

${condenseForCursor(skill.content)}
`);
  }

  sections.push(`# Skill References
# Use @file to reference detailed skill documentation:
${
    filteredSkills.map((s) =>
      `# @file ${relative(config.outputDir, s.path)} — ${s.frontmatter.name}`
    ).join('\n')
  }
`);

  return {
    platform: 'cursor',
    filename: '.cursorrules',
    content: sections.join('\n'),
  };
}

export function generateCopilot(skills: ParsedSkill[], config: BuildConfig): GeneratedOutput {
  const sections: string[] = [];

  sections.push(`# GitHub Copilot Instructions

> Auto-generated from skills/ — DO NOT EDIT DIRECTLY
> Generated: ${new Date().toISOString()}
> Source: ${config.skillsDir}

---
`);

  const filteredSkills = skills.filter(
    (s) => !s.frontmatter.platforms || s.frontmatter.platforms.includes('copilot'),
  );

  for (const skill of filteredSkills) {
    sections.push(`## ${formatTitle(skill.frontmatter.name)}

${skill.frontmatter.description}

${condenseForCopilot(skill.content)}

---
`);
  }

  return {
    platform: 'copilot',
    filename: 'copilot-instructions.md',
    content: sections.join('\n'),
  };
}
