import { describe, it, expect } from 'vitest';
import { join } from 'node:path';

import {
  parseFrontmatter,
  discoverSkills,
  discoverSkillsForValidation,
  sortSkillsByDependency,
  formatTitle,
  condenseForCursor,
  condenseForCopilot,
  validateSkill,
  generateClaudeCode,
  generateCursor,
  generateCopilot,
  type ParsedSkill,
  type SkillFrontmatter,
  type DiscoveredSkill,
  type BuildConfig,
} from '../lib.js';

const FIXTURES_DIR = join(import.meta.dirname, 'fixtures');

// ============================================================================
// parseFrontmatter
// ============================================================================

describe('parseFrontmatter', () => {
  it('parses basic key-value pairs', () => {
    const input = `---
name: my-skill
version: 1.0.0
---
# Content`;

    const { frontmatter, content } = parseFrontmatter(input);
    expect(frontmatter.name).toBe('my-skill');
    expect(frontmatter.version).toBe('1.0.0');
    expect(content).toBe('# Content');
  });

  it('parses array items with dash syntax', () => {
    const input = `---
name: test
triggers:
  - alpha
  - beta
  - gamma
---
Body`;

    const { frontmatter } = parseFrontmatter(input);
    expect(frontmatter.triggers).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('parses inline empty array []', () => {
    const input = `---
name: test
triggers: []
depends-on: []
---
Body`;

    const { frontmatter } = parseFrontmatter(input);
    expect(frontmatter.triggers).toEqual([]);
    expect(frontmatter['depends-on']).toEqual([]);
    expect(Array.isArray(frontmatter.triggers)).toBe(true);
  });

  it('parses multiline scalar with >', () => {
    const input = `---
name: test
description: >
  This is a long
  description that spans
  multiple lines.
version: 1.0.0
---
Body`;

    const { frontmatter } = parseFrontmatter(input);
    expect(frontmatter.description).toBe(
      'This is a long description that spans multiple lines.',
    );
    expect(frontmatter.version).toBe('1.0.0');
  });

  it('returns empty frontmatter when no delimiters present', () => {
    const input = '# Just content\n\nNo frontmatter here.';
    const { frontmatter, content } = parseFrontmatter(input);
    expect(frontmatter).toEqual({});
    expect(content).toBe(input);
  });

  it('skips YAML comments', () => {
    const input = `---
# This is a comment
name: test
# Another comment
version: 1.0.0
---
Body`;

    const { frontmatter } = parseFrontmatter(input);
    expect(frontmatter.name).toBe('test');
    expect(frontmatter.version).toBe('1.0.0');
  });

  it('handles multiline scalar at end of frontmatter', () => {
    const input = `---
name: test
description: >
  Trailing multiline
  value here.
---
Body`;

    const { frontmatter } = parseFrontmatter(input);
    expect(frontmatter.description).toBe('Trailing multiline value here.');
  });

  it('strips content whitespace', () => {
    const input = `---
name: test
---

  # Content with leading whitespace

`;

    const { content } = parseFrontmatter(input);
    expect(content).toBe('# Content with leading whitespace');
  });
});

// ============================================================================
// discoverSkills
// ============================================================================

describe('discoverSkills', () => {
  it('discovers skills recursively from fixture directory', () => {
    const skills = discoverSkills(FIXTURES_DIR);
    const names = skills.map((s) => s.frontmatter.name).sort();
    expect(names).toEqual(['alpha', 'beta', 'control', 'workflow']);
  });

  it('skips _meta, _generators, _output directories', () => {
    const skills = discoverSkills(FIXTURES_DIR);
    const paths = skills.map((s) => s.path);
    expect(paths.every((p) => !p.includes('_meta'))).toBe(true);
    expect(paths.every((p) => !p.includes('_output'))).toBe(true);
  });

  it('returns empty array for nonexistent directory', () => {
    const skills = discoverSkills('/nonexistent/path');
    expect(skills).toEqual([]);
  });

  it('sets sourceDir correctly', () => {
    const skills = discoverSkills(FIXTURES_DIR);
    const control = skills.find((s) => s.frontmatter.name === 'control');
    const alpha = skills.find((s) => s.frontmatter.name === 'alpha');
    const workflow = skills.find((s) => s.frontmatter.name === 'workflow');

    expect(control?.sourceDir).toBe('.');
    expect(alpha?.sourceDir).toBe('atomic');
    expect(workflow?.sourceDir).toBe('orchestrator');
  });

  it('skips files without name or description', () => {
    // _meta/should-be-skipped.md doesn't have frontmatter
    // It also lives in _meta which is skipped, but this tests the fallback
    const skills = discoverSkills(FIXTURES_DIR);
    expect(skills.length).toBe(4);
  });
});

// ============================================================================
// discoverSkillsForValidation
// ============================================================================

describe('discoverSkillsForValidation', () => {
  it('discovers skills with relativePath and lineCount', () => {
    const skills = discoverSkillsForValidation(FIXTURES_DIR);
    expect(skills.length).toBe(4);

    const alpha = skills.find((s) => s.frontmatter.name === 'alpha');
    expect(alpha?.relativePath).toBe('atomic/alpha.skill.md');
    expect(alpha?.lineCount).toBeGreaterThan(0);
  });
});

// ============================================================================
// sortSkillsByDependency
// ============================================================================

describe('sortSkillsByDependency', () => {
  it('puts control skills first', () => {
    const skills = discoverSkills(FIXTURES_DIR);
    const sorted = sortSkillsByDependency(skills);
    expect(sorted[0].frontmatter.name).toBe('control');
  });

  it('places dependencies before dependents', () => {
    const skills = discoverSkills(FIXTURES_DIR);
    const sorted = sortSkillsByDependency(skills);
    const names = sorted.map((s) => s.frontmatter.name);

    const alphaIdx = names.indexOf('alpha');
    const betaIdx = names.indexOf('beta');
    const workflowIdx = names.indexOf('workflow');

    // alpha before beta (beta depends on alpha)
    expect(alphaIdx).toBeLessThan(betaIdx);
    // alpha and beta before workflow (workflow depends on both)
    expect(alphaIdx).toBeLessThan(workflowIdx);
    expect(betaIdx).toBeLessThan(workflowIdx);
  });

  it('handles circular dependencies without crashing', () => {
    const circularSkills: ParsedSkill[] = [
      {
        frontmatter: { name: 'a', description: 'A', 'depends-on': ['b'] },
        content: '',
        path: '/a.skill.md',
        sourceDir: '.',
      },
      {
        frontmatter: { name: 'b', description: 'B', 'depends-on': ['a'] },
        content: '',
        path: '/b.skill.md',
        sourceDir: '.',
      },
    ];

    // Should not throw
    const sorted = sortSkillsByDependency(circularSkills);
    expect(sorted.length).toBeGreaterThan(0);
  });

  it('handles skills with no dependencies', () => {
    const skills: ParsedSkill[] = [
      {
        frontmatter: { name: 'x', description: 'X' },
        content: '',
        path: '/x.skill.md',
        sourceDir: '.',
      },
      {
        frontmatter: { name: 'y', description: 'Y' },
        content: '',
        path: '/y.skill.md',
        sourceDir: '.',
      },
    ];

    const sorted = sortSkillsByDependency(skills);
    expect(sorted.length).toBe(2);
  });
});

// ============================================================================
// formatTitle
// ============================================================================

describe('formatTitle', () => {
  it('converts kebab-case to Title Case', () => {
    expect(formatTitle('commit-craft')).toBe('Commit Craft');
  });

  it('handles single word', () => {
    expect(formatTitle('control')).toBe('Control');
  });

  it('handles multiple hyphens', () => {
    expect(formatTitle('pr-diff-analysis')).toBe('Pr Diff Analysis');
  });
});

// ============================================================================
// condenseForCursor
// ============================================================================

describe('condenseForCursor', () => {
  it('keeps headers, lists, and short lines', () => {
    const input = `# Header

- item one
- item two

Short line.`;

    const result = condenseForCursor(input);
    expect(result).toContain('# Header');
    expect(result).toContain('- item one');
    expect(result).toContain('Short line.');
  });

  it('drops lines >= 100 chars outside code blocks', () => {
    const longLine = 'A'.repeat(100);
    const input = `# Header\n\n${longLine}\n\nShort.`;

    const result = condenseForCursor(input);
    expect(result).not.toContain(longLine);
    expect(result).toContain('Short.');
  });

  it('truncates code blocks longer than 15 lines', () => {
    const codeLines = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`).join('\n');
    const input = `\`\`\`typescript\n${codeLines}\n\`\`\``;

    const result = condenseForCursor(input);
    expect(result).toContain('line 1');
    expect(result).toContain('line 15');
    expect(result).not.toContain('line 16');
    expect(result).toContain('# ... (truncated)');
  });

  it('keeps short code blocks intact', () => {
    const input = `\`\`\`typescript
const x = 1;
const y = 2;
\`\`\``;

    const result = condenseForCursor(input);
    expect(result).toContain('const x = 1;');
    expect(result).toContain('const y = 2;');
    expect(result).not.toContain('truncated');
  });

  it('keeps table rows (pipe-prefixed lines)', () => {
    const input = `| Column A | Column B |
|----------|----------|
| value 1  | value 2  |`;

    const result = condenseForCursor(input);
    expect(result).toContain('| Column A | Column B |');
    expect(result).toContain('| value 1  | value 2  |');
  });
});

// ============================================================================
// condenseForCopilot
// ============================================================================

describe('condenseForCopilot', () => {
  it('keeps headers, lists, and numbered items', () => {
    const input = `# Header

- bullet
* star bullet
1. numbered

Some prose under 120 chars.`;

    const result = condenseForCopilot(input);
    expect(result).toContain('# Header');
    expect(result).toContain('- bullet');
    expect(result).toContain('* star bullet');
    expect(result).toContain('1. numbered');
    expect(result).toContain('Some prose under 120 chars.');
  });

  it('drops lines >= 120 chars outside code blocks', () => {
    const longLine = 'B'.repeat(120);
    const input = `# Header\n${longLine}\nShort.`;

    const result = condenseForCopilot(input);
    expect(result).not.toContain(longLine);
  });

  it('preserves all code block content', () => {
    const codeLines = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n');
    const input = `\`\`\`\n${codeLines}\n\`\`\``;

    const result = condenseForCopilot(input);
    expect(result).toContain('line 30');
  });
});

// ============================================================================
// validateSkill
// ============================================================================

describe('validateSkill', () => {
  const allNames = new Set(['alpha', 'beta', 'control']);

  function makeSkill(overrides: Partial<DiscoveredSkill> = {}): DiscoveredSkill {
    return {
      path: '/skills/atomic/test.skill.md',
      relativePath: 'atomic/test.skill.md',
      frontmatter: { name: 'test', description: 'A test skill.', type: 'atomic' },
      content: '# Test',
      lineCount: 10,
      ...overrides,
    };
  }

  it('returns no errors for a valid skill', () => {
    const errors = validateSkill(makeSkill(), allNames);
    expect(errors).toEqual([]);
  });

  it('errors on missing name', () => {
    const skill = makeSkill({ frontmatter: { description: 'Desc' } as SkillFrontmatter });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'name' && e.severity === 'error')).toBe(true);
  });

  it('errors on missing description', () => {
    const skill = makeSkill({ frontmatter: { name: 'test' } as SkillFrontmatter });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'description' && e.severity === 'error')).toBe(true);
  });

  it('warns on non-kebab-case name', () => {
    const skill = makeSkill({
      frontmatter: { name: 'NotKebab', description: 'Desc', type: 'atomic' },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'name' && e.severity === 'warning')).toBe(true);
  });

  it('warns on description over 200 chars', () => {
    const skill = makeSkill({
      frontmatter: { name: 'test', description: 'X'.repeat(201), type: 'atomic' },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'description' && e.message.includes('200'))).toBe(true);
  });

  it('errors on invalid type', () => {
    const skill = makeSkill({
      frontmatter: {
        name: 'test',
        description: 'Desc',
        type: 'invalid' as SkillFrontmatter['type'],
      },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'type' && e.severity === 'error')).toBe(true);
  });

  it('warns when type does not match directory', () => {
    const skill = makeSkill({
      relativePath: 'orchestrator/test.skill.md',
      frontmatter: { name: 'test', description: 'Desc', type: 'atomic' },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'type' && e.message.includes('expected atomic/'))).toBe(
      true,
    );
  });

  it('warns on non-semver version', () => {
    const skill = makeSkill({
      frontmatter: { name: 'test', description: 'Desc', type: 'atomic', version: 'v1' },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'version')).toBe(true);
  });

  it('errors on invalid platform', () => {
    const skill = makeSkill({
      frontmatter: {
        name: 'test',
        description: 'Desc',
        type: 'atomic',
        platforms: ['claude-code', 'vscode'] as SkillFrontmatter['platforms'],
      },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'platforms' && e.message.includes('vscode'))).toBe(true);
  });

  it('errors on unknown dependency', () => {
    const skill = makeSkill({
      frontmatter: {
        name: 'test',
        description: 'Desc',
        type: 'atomic',
        'depends-on': ['nonexistent'],
      },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'depends-on' && e.message.includes('nonexistent'))).toBe(
      true,
    );
  });

  it('warns on files exceeding 500 lines', () => {
    const skill = makeSkill({ lineCount: 501 });
    const errors = validateSkill(skill, allNames);
    expect(errors.some((e) => e.field === 'content' && e.message.includes('500'))).toBe(true);
  });

  it('accepts valid depends-on references', () => {
    const skill = makeSkill({
      frontmatter: {
        name: 'test',
        description: 'Desc',
        type: 'atomic',
        'depends-on': ['alpha', 'beta'],
      },
    });
    const errors = validateSkill(skill, allNames);
    expect(errors.filter((e) => e.field === 'depends-on')).toEqual([]);
  });
});

// ============================================================================
// Platform Generators (integration-style)
// ============================================================================

describe('platform generators', () => {
  const skills = discoverSkills(FIXTURES_DIR);
  const sorted = sortSkillsByDependency(skills);

  const config: BuildConfig = {
    skillsDir: FIXTURES_DIR,
    outputDir: join(FIXTURES_DIR, '_output'),
    platforms: new Set(['claude-code', 'cursor', 'copilot']),
    dryRun: false,
    watch: false,
    verbose: false,
  };

  describe('generateClaudeCode', () => {
    it('produces CLAUDE.md with all skills', () => {
      const output = generateClaudeCode(sorted, config);
      expect(output.filename).toBe('CLAUDE.md');
      expect(output.platform).toBe('claude-code');
      expect(output.content).toContain('# Project Intelligence');
      expect(output.content).toContain('## Control');
      expect(output.content).toContain('## Alpha');
      expect(output.content).toContain('## Beta');
      expect(output.content).toContain('Skills Index');
    });

    it('filters skills by platform', () => {
      // Alpha has platforms: [claude-code, cursor] — no copilot
      // So claude-code output should include alpha
      const output = generateClaudeCode(sorted, config);
      expect(output.content).toContain('Alpha');
    });
  });

  describe('generateCursor', () => {
    it('produces .cursorrules with @file references', () => {
      const output = generateCursor(sorted, config);
      expect(output.filename).toBe('.cursorrules');
      expect(output.content).toContain('# Cursor Rules');
      expect(output.content).toContain('@file');
      expect(output.content).toContain('Skill References');
    });
  });

  describe('generateCopilot', () => {
    it('produces copilot-instructions.md', () => {
      const output = generateCopilot(sorted, config);
      expect(output.filename).toBe('copilot-instructions.md');
      expect(output.content).toContain('# GitHub Copilot Instructions');
    });

    it('excludes skills not targeting copilot', () => {
      // Alpha has platforms: [claude-code, cursor] — no copilot
      const output = generateCopilot(sorted, config);
      expect(output.content).not.toContain('## Alpha');
    });

    it('includes skills targeting copilot', () => {
      // Beta has platforms: [claude-code, cursor, copilot]
      const output = generateCopilot(sorted, config);
      expect(output.content).toContain('## Beta');
    });
  });
});
