// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import lock from '../package-lock.json';
import { version } from '../package.json';

const read = (file) => readFileSync(file, 'utf8');

it('the built card says which version it is', async () => {
  const info = vi.spyOn(console, 'info').mockImplementation(() => {});
  await import('../dist/cyber-timer-card.js');
  expect(info).toHaveBeenCalledWith(`Cyber Timer Card ${version}`);
  const { schema, computeLabel } = customElements.get('cyber-timer-card').getConfigForm();
  expect(computeLabel(schema.at(-1))).toBe(`Version ${version}`);
});

it('the changelog and lock file know this version', () => {
  expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(read('CHANGELOG.md')).toContain(`\n## ${version} (`);
  expect([lock.version, lock.packages[''].version]).toEqual([version, version]);
});
