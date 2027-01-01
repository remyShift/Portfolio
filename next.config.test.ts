// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllEnvs());

describe('the content security policy', () => {
  it('lets a page decode a compressed model, and run no text as code', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    const scripts = (await policyOfTheSite()).find((directive) => directive.startsWith('script-src'))?.split(' ');

    expect(scripts).toContain("'wasm-unsafe-eval'");
    expect(scripts).not.toContain("'unsafe-eval'");
  });
});

async function policyOfTheSite() {
  const { default: config } = await import('./next.config.mjs');
  const headers = (await config.headers?.())?.flatMap((rule) => rule.headers) ?? [];
  return headers.find(({ key }) => key === 'Content-Security-Policy')?.value.split('; ') ?? [];
}
