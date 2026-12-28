import { expect, test } from 'bun:test';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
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
