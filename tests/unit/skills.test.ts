import { existsSync, readdirSync, readFileSync } from 'node:fs';
import {
  ActionCatalog,
  allowedToAgents,
  FiguresController,
  MediaController,
  ModuleCatalog,
  needsApproval,
  ReportsController,
} from '@commerce/core';
import { describe, expect, it } from 'vitest';
import { StoresController } from '../../packages/core/dist/stores/stores.controller.js';
import accounting from '../../modules/accounting/module.js';
import banking from '../../modules/banking/module.js';
import products from '../../modules/catalog/module.js';
import customers from '../../modules/customers/module.js';
import invoicing from '../../modules/invoicing/module.js';
import sales from '../../modules/sales/module.js';
import { buildReturn } from '../../modules/tax/server/boxes.js';
import tax from '../../modules/tax/module.js';

const root = new URL('../../skills/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const parts = [accounting, banking, customers, invoicing, products, sales, tax];
const modules = new ModuleCatalog(parts);
const catalog = new ActionCatalog(
  [
    StoresController,
    FiguresController,
    ReportsController,
    MediaController,
    ...parts.flatMap((each) => each.controllers ?? []),
  ],
  modules,
);
const viewer = modules.permissions.builtInRoles().find((role) => role.name === 'Viewer')!.permissions;
const on = new Set(parts.map((each) => each.id));

/** The MCP address's own tool, not an endpoint. */
const CHECK = 'get_approval';
const toolsIn = (text: string) =>
  [...new Set([...text.matchAll(/`((?:get|post|put|patch|delete)_\w+)`/g)].map((match) => match[1]!))].filter(
    (name) => name !== CHECK,
  );
const linksIn = (text: string) => [...text.matchAll(/\]\((?!https?:)([^)#]+)\)/g)].map((match) => match[1]!);

describe('every skill', () => {
  const names = readdirSync(root, { withFileTypes: true })
    .filter((each) => each.isDirectory())
    .map((each) => each.name);

  it.each(names)('%s has the front matter agents need, and its links lead somewhere', (name) => {
    const text = read(`${name}/SKILL.md`);
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
    const field = (key: string) => new RegExp(`^${key}: (.+)$`, 'm').exec(front)?.[1] ?? '';
    // The limits of the Agent Skills format (agentskills.io/specification).
    expect(name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(field('name')).toBe(name);
    expect(field('description').length).toBeGreaterThan(0);
    expect(field('description').length).toBeLessThanOrEqual(1024);
    expect(field('compatibility').length).toBeLessThanOrEqual(500);
    expect(text.split('\n').length).toBeLessThan(500);
    for (const link of linksIn(text)) expect(existsSync(new URL(`${name}/${link}`, root)), link).toBe(true);
  });
});

describe('the counterhouse skill', () => {
  const skill = read('counterhouse/SKILL.md');
  const pages = readdirSync(new URL('counterhouse/references/', root));
  const jobs = pages.filter((page) => page !== 'tax-boxes.md');

  it('leads to every job’s page, and the pages’ links lead somewhere', () => {
    for (const job of jobs) expect(linksIn(skill), job).toContain(`references/${job}`);
    for (const page of pages) {
      for (const link of linksIn(read(`counterhouse/references/${page}`))) expect(pages, page).toContain(link);
    }
  });

  it.each(jobs)('%s names only tools an agent can have, each with how it runs', (page) => {
    const text = read(`counterhouse/references/${page}`);
    // Its table of tools: the tool's name (or names) first, how it runs last.
    const runs = new Map(
      text
        .split('\n')
        .filter((line) => line.startsWith('| `'))
        .map((line) => line.split('|').map((cell) => cell.trim()))
        .flatMap((cells) => toolsIn(cells[1]!).map((name) => [name, cells.at(-2)!] as const)),
    );
    expect(runs.size).toBeGreaterThan(4);
    for (const name of toolsIn(text)) expect([...runs.keys()], `${name} is in the table`).toContain(name);
    for (const [name, said] of runs) {
      const action = catalog.named(name);
      expect(action, name).toBeDefined();
      expect(allowedToAgents(action!, ['*'], on), name).toBe(true);
      // A Viewer can do all the reading, and none of the changing.
      expect(allowedToAgents(action!, viewer, on), name).toBe(action!.risk === 'read');
      expect(said, name).toBe(action!.risk === 'read' ? 'reads' : needsApproval(action!.risk) ? 'waits' : 'at once');
    }
  });

  it('names only figures, breakdowns and reports there are', () => {
    const known = [...modules.figures.keys(), ...modules.breakdowns.keys(), ...modules.reports.keys()];
    const named = jobs.flatMap((page) =>
      [...read(`counterhouse/references/${page}`).matchAll(/\b(?:sales|invoicing|banking|accounting)\.[a-z-]+\b/g)].map(
        (match) => match[0],
      ),
    );
    const permissions = parts.flatMap((each) => each.permissions ?? []).map((each) => each.id);
    expect(named.length).toBeGreaterThan(5);
    for (const id of named) expect([...known, ...permissions], id).toContain(id);
  });

  it.each(['ae_vat', 'sa_vat', 'in_gst'] as const)('explains every box of %s', (scheme) => {
    const boxes = read('counterhouse/references/tax-boxes.md');
    const part = boxes.split('\n## ').find((each) => each.startsWith(`\`${scheme}\``))!;
    const named = new Set([...part.matchAll(/`([^`]+)`/g)].map((match) => match[1]!));
    // `1a`–`1g` names the boxes between as well.
    for (const [, from, to] of part.matchAll(/`(\w+)`–`(\w+)`/g)) {
      const [head, first, last] = [
        from!.slice(0, -1),
        from!.charCodeAt(from!.length - 1),
        to!.charCodeAt(to!.length - 1),
      ];
      for (let code = first; code <= last; code++) named.add(head + String.fromCharCode(code));
    }
    const built = buildReturn({ scheme, place: null }, []);
    for (const row of built.sections.flatMap((section) => section.rows)) expect(named, row.box).toContain(row.box);
  });
});
