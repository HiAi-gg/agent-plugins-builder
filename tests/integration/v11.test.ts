import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { configToPortablePlugin, pluginConfigSchema } from '../../packages/core/src/index';
import { generatePlugin } from '../../packages/generator/src/index';

test('portable hooks require 1.1.0 and are copied verbatim', () => {
  const root = mkdtempSync(join(tmpdir(), 'builder-'));
  const outputDir = join(root, 'out');
  const hooks = JSON.stringify({
    $schema: 'https://agent-plugins.org/schemas/1.1.0/hooks.schema.json',
    hooks: {},
  });
  const create = (specVersion: string) => {
    const config = pluginConfigSchema.parse({
      name: 'sample',
      specVersion,
      'hooks-file': 'input.json',
    });
    return generatePlugin({ plugin: configToPortablePlugin(config, root), outputDir });
  };
  try {
    writeFileSync(join(root, 'input.json'), hooks);
    expect(() => create('1.0.0')).toThrow();
    expect(() => create('9.9.9')).toThrow();
    writeFileSync(join(root, 'input.json'), '{}');
    expect(() => create('1.1.0')).toThrow();
    writeFileSync(join(root, 'input.json'), hooks);
    create('1.1.0');
    expect(readFileSync(join(outputDir, 'hooks.json'), 'utf8')).toBe(hooks);
    expect(JSON.parse(readFileSync(join(outputDir, 'plugin.json'), 'utf8')).$schema).toContain(
      '/1.1.0/'
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('package accepts hooks.json by manifest version', () => {
  const root = mkdtempSync(join(tmpdir(), 'builder-'));
  const pack = (version: string, hooks: string) => {
    const dir = join(root, version);
    mkdirSync(dir, { recursive: true });
    const $schema = `https://agent-plugins.org/schemas/${version}/plugin.schema.json`;
    writeFileSync(join(dir, 'plugin.json'), JSON.stringify({ $schema, name: 'sample' }));
    writeFileSync(join(dir, 'hooks.json'), hooks);
    const cli = join(import.meta.dir, '../../packages/cli/bin/agent-plugins');
    return spawnSync('bun', [cli, 'package', dir, '--dry-run'], { encoding: 'utf8' });
  };
  try {
    // 1.0.0 has no hooks component: warn, but package as Builder 0.1.0 did.
    const old = pack('1.0.0', '{"hooks":{}}');
    expect(old.status).toBe(0);
    expect(old.stdout).toContain('hooks.json is not part of 1.0.0');
    expect(pack('1.1.0', '{"hooks":{}}').status).toBe(2);
    const $schema = 'https://agent-plugins.org/schemas/1.1.0/hooks.schema.json';
    expect(pack('1.1.0', JSON.stringify({ $schema, hooks: {} })).status).toBe(0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
