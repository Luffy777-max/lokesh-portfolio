import { describe, expect, it } from 'vitest';
import {
  ARCHIVED_PROJECTS,
  CHAPTERS,
  CP_PROFILES,
  CP_VERIFIED_ON,
  KEYCAP_SKILLS,
  PROFILE_DATA,
  PROJECTS_DATA,
} from './portfolioData';
import { ProjectItem } from '../types/portfolio';

const allProjects: ProjectItem[] = [...PROJECTS_DATA, ...ARCHIVED_PROJECTS];

const unique = (values: string[]) => new Set(values).size === values.length;

describe('keycap skills', () => {
  it('keeps the 4x4 deck shape the scene is built around', () => {
    expect(KEYCAP_SKILLS).toHaveLength(16);
    expect(unique(KEYCAP_SKILLS.map((skill) => skill.id))).toBe(true);
    expect(unique(KEYCAP_SKILLS.map((skill) => skill.keyBind))).toBe(true);
    expect(unique(KEYCAP_SKILLS.map((skill) => skill.keyLabel))).toBe(true);
  });

  it('gives every skill a summary and a proof', () => {
    for (const skill of KEYCAP_SKILLS) {
      expect(skill.summary.trim().length).toBeGreaterThan(0);
      expect(skill.proof.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('projects', () => {
  it('renders at least one project and at most four so the 3D tile row stays readable', () => {
    expect(PROJECTS_DATA.length).toBeGreaterThan(0);
    expect(PROJECTS_DATA.length).toBeLessThanOrEqual(4);
  });

  it('numbers the shown projects 01, 02, … in the order they render', () => {
    // Archived entries keep whatever index they had: nothing renders them, so
    // a new project can take 03 without renumbering the archive.
    expect(PROJECTS_DATA.map((project) => project.index)).toEqual(
      PROJECTS_DATA.map((_, position) => String(position + 1).padStart(2, '0')),
    );
  });

  it('never reuses an id across shown and archived work', () => {
    expect(unique(allProjects.map((project) => project.id))).toBe(true);
  });

  it('has a topology whose edges point at existing nodes', () => {
    for (const project of allProjects) {
      const nodeIds = new Set(project.architecture.nodes.map((node) => node.id));
      expect(nodeIds.size).toBe(project.architecture.nodes.length);
      expect(project.architecture.edges.length).toBeGreaterThan(0);

      for (const edge of project.architecture.edges) {
        expect(nodeIds.has(edge.from)).toBe(true);
        expect(nodeIds.has(edge.to)).toBe(true);
      }
    }
  });

  it('links every project to its own repository over https', () => {
    for (const project of allProjects) {
      expect(project.repoUrl.startsWith('https://github.com/')).toBe(true);
      if (project.liveUrl) {
        expect(project.liveUrl.startsWith('https://')).toBe(true);
      }
    }
  });
});

describe('competitive programming figures', () => {
  it('stamps the figures with a real calendar date', () => {
    expect(CP_VERIFIED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // 2026-02-30 parses but rolls over to March, so it does not survive the round trip.
    const parsed = new Date(`${CP_VERIFIED_ON}T00:00:00Z`);
    expect(parsed.toISOString().slice(0, 10)).toBe(CP_VERIFIED_ON);
  });

  it('uses unique platform ids', () => {
    expect(unique(CP_PROFILES.map((cp) => cp.id))).toBe(true);
  });
});

describe('profile data', () => {
  it('keeps the mail link and the address in sync', () => {
    expect(PROFILE_DATA.links.email).toBe(`mailto:${PROFILE_DATA.email}`);
  });

  it('defines every chapter id exactly once', () => {
    expect(unique(CHAPTERS.map((chapter) => chapter.id))).toBe(true);
  });
});
