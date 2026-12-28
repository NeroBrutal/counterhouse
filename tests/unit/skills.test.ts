import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { ActionCatalog, allowedToAgents, ModuleCatalog, needsApproval, PermissionCatalog } from '@commerce/core';
import { describe, expect, it } from 'vitest';
import accounting from '../../modules/accounting/module.js';
import customers from '../../modules/customers/module.js';
import invoicing from '../../modules/invoicing/module.js';
import { buildReturn } from '../../modules/tax/server/boxes.js';
import tax from '../../modules/tax/module.js';

const root = new URL('../../skills/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const parts = [accounting, customers, invoicing, tax];
const catalog = new ActionCatalog(
  parts.flatMap((each) => each.controllers ?? []),
  new ModuleCatalog(parts),
);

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
    for (const [, link] of text.matchAll(/\]\((?!https?:)([^)#]+)\)/g)) {
      expect(existsSync(new URL(`${name}/${link}`, root)), link).toBe(true);
    }
  });
});

describe('the tax-return skill', () => {
  const skill = read('tax-return/SKILL.md');
  const boxes = read('tax-return/references/boxes.md');
  const tools = [...new Set([...skill.matchAll(/`((?:get|post|put|patch|delete)_\w+)`/g)].map((match) => match[1]!))]
    // The MCP address's own tool, not an endpoint.
    .filter((name) => name !== 'get_approval');
  const viewer = new PermissionCatalog(parts.flatMap((each) => each.permissions ?? []))
    .builtInRoles()
    .find((role) => role.name === 'Viewer')!.permissions;
  const on = new Set(parts.map((each) => each.id));

  it('names only tools an agent can have, and a Viewer has every one that reads', () => {
    expect(tools.length).toBeGreaterThan(8);
    for (const name of tools) {
      const action = catalog.named(name);
      expect(action, name).toBeDefined();
      expect(allowedToAgents(action!, ['*'], on), name).toBe(true);
      expect(allowedToAgents(action!, viewer, on), name).toBe(action!.risk === 'read');
    }
  });

  it('says rightly which changes happen at once and which wait for a person', () => {
    const waits = (name: string) => needsApproval(catalog.named(name)!.risk);
    expect(waits('post_tax_returns_by_starts_on_adjustments')).toBe(false);
    expect(waits('delete_tax_returns_by_starts_on_adjustments_by_id')).toBe(false);
    expect(waits('post_tax_returns_by_starts_on_file')).toBe(true);
  });

  it.each(['ae_vat', 'sa_vat', 'in_gst'] as const)('explains every box of %s', (scheme) => {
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
