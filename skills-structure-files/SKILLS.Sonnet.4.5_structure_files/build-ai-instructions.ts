#!/usr/bin/env npx tsx
/**
 * build-ai-instructions.ts
 *
 * Compiles skills from .github/skills/ into platform-specific instruction files:
 * - CLAUDE.md (Claude Code CLI)
 * - .cursorrules (Cursor IDE)
 * - .github/copilot-instructions.md (GitHub Copilot)
 *
 * Usage:
 *   npx tsx scripts/build-ai-instructions.ts
 *   npx tsx scripts/build-ai-instructions.ts --watch
 *   npx tsx scripts/build-ai-instructions.ts --platforms=cursor,copilot
 *   npx tsx scripts/build-ai-instructions.ts --dry-run
 */

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { watch } from "node:fs";

// ============================================================================
// Types
// ============================================================================

interface SkillFrontmatter {
  name: string;
  description: string;
  triggers?: string[];
  platforms?: ("claude-code" | "cursor" | "copilot")[];
  "depends-on"?: string[];
}

interface ParsedSkill {
  frontmatter: SkillFrontmatter;
  content: string;
  path: string;
  category: string;
}

interface BuildConfig {
  skillsDir: string;
  outputDir: string;
  platforms: Set<"claude-code" | "cursor" | "copilot">;
  dryRun: boolean;
  watch: boolean;
  verbose: boolean;
}

interface GeneratedOutput {
  platform: string;
  filename: string;
  content: string;
}

// ============================================================================
// YAML Frontmatter Parser (minimal, no external deps)
// ============================================================================

function parseFrontmatter(fileContent: string): { frontmatter: Record<string, unknown>; content: string } {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = fileContent.match(frontmatterRegex);

  if (!match) {
    return { frontmatter: {}, content: fileContent };
  }

  const [, yamlContent, markdownContent] = match;
  const frontmatter: Record<string, unknown> = {};

  // Simple YAML parser for our use case
  const lines = yamlContent.split("\n");
  let currentKey: string | null = null;
  let currentArray: string[] | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    // Check for array item
    if (trimmed.startsWith("- ") && currentKey) {
      const value = trimmed.slice(2).trim();
      if (!currentArray) {
        currentArray = [];
        frontmatter[currentKey] = currentArray;
      }
      currentArray.push(value);
      continue;
    }

    // Check for key: value pair
    const colonIndex = trimmed.indexOf(":");
    if (colonIndex > 0) {
      const key = trimmed.slice(0, colonIndex).trim();
      const value = trimmed.slice(colonIndex + 1).trim();

      currentKey = key;
      currentArray = null;

      if (value) {
        frontmatter[key] = value;
      }
    }
  }

  return { frontmatter, content: markdownContent.trim() };
}

// ============================================================================
// Skill Discovery & Parsing
// ============================================================================

function discoverSkills(skillsDir: string): ParsedSkill[] {
  const skills: ParsedSkill[] = [];

  if (!existsSync(skillsDir)) {
    console.warn(`⚠️  Skills directory not found: ${skillsDir}`);
    return skills;
  }

  const categories = readdirSync(skillsDir).filter((item) => {
    const itemPath = join(skillsDir, item);
    return statSync(itemPath).isDirectory() && !item.startsWith("_");
  });

  for (const category of categories) {
    const categoryPath = join(skillsDir, category);
    const skillFile = join(categoryPath, "SKILL.md");

    if (existsSync(skillFile)) {
      try {
        const fileContent = readFileSync(skillFile, "utf-8");
        const { frontmatter, content } = parseFrontmatter(fileContent);

        // Validate required fields
        if (!frontmatter.name || !frontmatter.description) {
          console.warn(`⚠️  Skipping ${category}: missing required frontmatter (name, description)`);
          continue;
        }

        skills.push({
          frontmatter: frontmatter as SkillFrontmatter,
          content,
          path: skillFile,
          category,
        });
      } catch (error) {
        console.error(`❌ Error parsing ${skillFile}:`, error);
      }
    }
  }

  return skills;
}

function sortSkillsByDependency(skills: ParsedSkill[]): ParsedSkill[] {
  const skillMap = new Map(skills.map((s) => [s.frontmatter.name, s]));
  const sorted: ParsedSkill[] = [];
  const visited = new Set<string>();
  const visiting = new Set<string>();

  function visit(skill: ParsedSkill) {
    const name = skill.frontmatter.name;
    if (visited.has(name)) return;
    if (visiting.has(name)) {
      console.warn(`⚠️  Circular dependency detected involving: ${name}`);
      return;
    }

    visiting.add(name);

    const deps = skill.frontmatter["depends-on"] || [];
    for (const dep of deps) {
      const depSkill = skillMap.get(dep);
      if (depSkill) visit(depSkill);
    }

    visiting.delete(name);
    visited.add(name);
    sorted.push(skill);
  }

  for (const skill of skills) {
    visit(skill);
  }

  return sorted;
}

// ============================================================================
// Platform-Specific Generators
// ============================================================================

function generateClaudeCode(skills: ParsedSkill[], config: BuildConfig): GeneratedOutput {
  const sections: string[] = [];

  sections.push(`# Project Intelligence

> Auto-generated from .github/skills/ - DO NOT EDIT DIRECTLY
> Generated: ${new Date().toISOString()}
> Source: ${relative(config.outputDir, config.skillsDir)}

This file captures project-specific patterns, conventions, and intelligence that help Claude Code understand and work effectively with this codebase.
`);

  // Group skills by category for better organization
  const filteredSkills = skills.filter(
    (s) => !s.frontmatter.platforms || s.frontmatter.platforms.includes("claude-code")
  );

  for (const skill of filteredSkills) {
    sections.push(`## ${formatTitle(skill.frontmatter.name)}

${skill.frontmatter.description}

${skill.content}
`);
  }

  // Add cross-reference section
  sections.push(`---

## Skills Index

| Skill | Description | Triggers |
|-------|-------------|----------|
${filteredSkills
  .map(
    (s) =>
      `| ${s.frontmatter.name} | ${s.frontmatter.description.slice(0, 50)}${s.frontmatter.description.length > 50 ? "..." : ""} | ${(s.frontmatter.triggers || []).join(", ") || "-"} |`
  )
  .join("\n")}
`);

  return {
    platform: "claude-code",
    filename: "CLAUDE.md",
    content: sections.join("\n"),
  };
}

function generateCursor(skills: ParsedSkill[], config: BuildConfig): GeneratedOutput {
  const sections: string[] = [];

  sections.push(`# Cursor Rules
# Auto-generated from .github/skills/ - DO NOT EDIT DIRECTLY
# Generated: ${new Date().toISOString()}

# Project Context
You are working in a TypeScript monorepo using pnpm workspaces.
Node.js version: 24.x (managed via nvm)
Package manager: pnpm (strict mode)

# Code Style & Conventions
`);

  const filteredSkills = skills.filter(
    (s) => !s.frontmatter.platforms || s.frontmatter.platforms.includes("cursor")
  );

  for (const skill of filteredSkills) {
    // Cursor prefers more compact format, so we'll condense
    sections.push(`## ${formatTitle(skill.frontmatter.name)}
${skill.frontmatter.description}

${condenseForCursor(skill.content)}
`);
  }

  // Add skill file references for Cursor's @file feature
  sections.push(`# Skill References
# Use @file to reference detailed skill documentation:
${filteredSkills.map((s) => `# @file ${relative(config.outputDir, s.path)} - ${s.frontmatter.name}`).join("\n")}
`);

  return {
    platform: "cursor",
    filename: ".cursorrules",
    content: sections.join("\n"),
  };
}

function generateCopilot(skills: ParsedSkill[], config: BuildConfig): GeneratedOutput {
  const sections: string[] = [];

  sections.push(`# GitHub Copilot Instructions

> Auto-generated from .github/skills/ - DO NOT EDIT DIRECTLY
> Generated: ${new Date().toISOString()}

## Project Overview

This is a TypeScript monorepo using pnpm workspaces with strict mode enabled.

**Key Technologies:**
- Node.js 24.x (via nvm)
- TypeScript (strict mode)
- pnpm workspaces
- Conventional commits

---
`);

  const filteredSkills = skills.filter(
    (s) => !s.frontmatter.platforms || s.frontmatter.platforms.includes("copilot")
  );

  for (const skill of filteredSkills) {
    // Copilot works best with concise, direct instructions
    sections.push(`## ${formatTitle(skill.frontmatter.name)}

${skill.frontmatter.description}

${condenseForCopilot(skill.content)}

---
`);
  }

  return {
    platform: "copilot",
    filename: ".github/copilot-instructions.md",
    content: sections.join("\n"),
  };
}

// ============================================================================
// Content Transformers
// ============================================================================

function formatTitle(name: string): string {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function condenseForCursor(content: string): string {
  // Cursor has size limits, so we need to be concise
  // Remove verbose examples, keep rules and key points
  const lines = content.split("\n");
  const condensed: string[] = [];
  let inCodeBlock = false;
  let codeBlockLines = 0;

  for (const line of lines) {
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      if (inCodeBlock) {
        codeBlockLines = 0;
        condensed.push(line);
      } else if (codeBlockLines <= 15) {
        condensed.push(line);
      } else {
        // Truncate long code blocks
        condensed.push("# ... (truncated)");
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
      // Skip verbose explanatory paragraphs, keep headers and lists
      if (line.startsWith("#") || line.startsWith("-") || line.startsWith("*") || line.trim() === "") {
        condensed.push(line);
      } else if (line.length < 100) {
        condensed.push(line);
      }
    }
  }

  return condensed.join("\n");
}

function condenseForCopilot(content: string): string {
  // Copilot works best with bullet points and short instructions
  const lines = content.split("\n");
  const condensed: string[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      condensed.push(line);
      continue;
    }

    if (inCodeBlock) {
      condensed.push(line);
    } else {
      // Convert prose to bullet points where sensible
      if (line.startsWith("#") || line.startsWith("-") || line.startsWith("*") || line.trim() === "") {
        condensed.push(line);
      } else if (line.match(/^\d+\./)) {
        condensed.push(line);
      } else if (line.length > 0 && line.length < 120) {
        condensed.push(line);
      }
    }
  }

  return condensed.join("\n");
}

// ============================================================================
// File Writing
// ============================================================================

function writeOutput(output: GeneratedOutput, config: BuildConfig): void {
  const outputPath = join(config.outputDir, output.filename);

  // Ensure directory exists
  const dir = outputPath.substring(0, outputPath.lastIndexOf("/"));
  if (dir && !existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  if (config.dryRun) {
    console.log(`\n📄 [DRY RUN] Would write: ${outputPath}`);
    console.log(`   Size: ${output.content.length} bytes`);
    if (config.verbose) {
      console.log("   Preview (first 500 chars):");
      console.log("   " + output.content.slice(0, 500).replace(/\n/g, "\n   "));
    }
    return;
  }

  writeFileSync(outputPath, output.content, "utf-8");
  console.log(`✅ Generated: ${outputPath} (${output.content.length} bytes)`);
}

// ============================================================================
// Main Build Function
// ============================================================================

function build(config: BuildConfig): void {
  console.log("\n🔨 Building AI instruction files...\n");
  console.log(`   Skills directory: ${config.skillsDir}`);
  console.log(`   Output directory: ${config.outputDir}`);
  console.log(`   Platforms: ${[...config.platforms].join(", ")}`);
  console.log(`   Dry run: ${config.dryRun}`);
  console.log("");

  // Discover and parse skills
  const skills = discoverSkills(config.skillsDir);

  if (skills.length === 0) {
    console.warn("⚠️  No skills found. Nothing to generate.");
    return;
  }

  console.log(`📚 Found ${skills.length} skill(s):`);
  for (const skill of skills) {
    console.log(`   - ${skill.frontmatter.name} (${skill.category})`);
  }
  console.log("");

  // Sort by dependencies
  const sortedSkills = sortSkillsByDependency(skills);

  // Generate platform-specific outputs
  const outputs: GeneratedOutput[] = [];

  if (config.platforms.has("claude-code")) {
    outputs.push(generateClaudeCode(sortedSkills, config));
  }

  if (config.platforms.has("cursor")) {
    outputs.push(generateCursor(sortedSkills, config));
  }

  if (config.platforms.has("copilot")) {
    outputs.push(generateCopilot(sortedSkills, config));
  }

  // Write outputs
  for (const output of outputs) {
    writeOutput(output, config);
  }

  console.log("\n✨ Build complete!\n");
}

// ============================================================================
// CLI
// ============================================================================

function main() {
  const { values } = parseArgs({
    options: {
      "skills-dir": { type: "string", default: ".github/skills" },
      "output-dir": { type: "string", default: "." },
      platforms: { type: "string", default: "claude-code,cursor,copilot" },
      "dry-run": { type: "boolean", default: false },
      watch: { type: "boolean", short: "w", default: false },
      verbose: { type: "boolean", short: "v", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: true,
  });

  if (values.help) {
    console.log(`
Usage: npx tsx scripts/build-ai-instructions.ts [options]

Options:
  --skills-dir <path>    Skills source directory (default: .github/skills)
  --output-dir <path>    Output directory (default: .)
  --platforms <list>     Comma-separated platforms: claude-code,cursor,copilot
  --dry-run              Preview changes without writing files
  -w, --watch            Watch for changes and rebuild
  -v, --verbose          Show detailed output
  -h, --help             Show this help message

Examples:
  npx tsx scripts/build-ai-instructions.ts
  npx tsx scripts/build-ai-instructions.ts --platforms=cursor,copilot
  npx tsx scripts/build-ai-instructions.ts --dry-run --verbose
  npx tsx scripts/build-ai-instructions.ts --watch
`);
    process.exit(0);
  }

  const config: BuildConfig = {
    skillsDir: values["skills-dir"] as string,
    outputDir: values["output-dir"] as string,
    platforms: new Set(
      (values.platforms as string).split(",").map((p) => p.trim()) as ("claude-code" | "cursor" | "copilot")[]
    ),
    dryRun: values["dry-run"] as boolean,
    watch: values.watch as boolean,
    verbose: values.verbose as boolean,
  };

  // Initial build
  build(config);

  // Watch mode
  if (config.watch) {
    console.log(`👀 Watching ${config.skillsDir} for changes...\n`);

    let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

    watch(config.skillsDir, { recursive: true }, (eventType, filename) => {
      if (!filename?.endsWith(".md")) return;

      // Debounce rapid changes
      if (debounceTimeout) clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => {
        console.log(`\n📝 Change detected: ${filename}`);
        build(config);
      }, 100);
    });
  }
}

main();
