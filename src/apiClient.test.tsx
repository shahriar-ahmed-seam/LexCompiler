// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installApiClient } from './apiClient';

const realFetch = window.fetch;

/** The server's answer to a signed-out request (server/security.ts). */
const signedOut = (loginUrl: string) => vi.fn(async () => new Response(JSON.stringify({ error: 'sign in', loginUrl }), { status: 401 }));

/** jsdom can't navigate, so location is a stand-in that records assign(). */
function at(path: string) {
  const url = new URL(path, 'https://lexc.test');
  const assign = vi.fn();
  vi.stubGlobal('location', { origin: url.origin, pathname: url.pathname, search: url.search, assign });
  return assign;
}

describe('installApiClient', () => {
  beforeEach(() => vi.stubGlobal('prompt', vi.fn()));
  afterEach(() => {
    window.fetch = realFetch;
    vi.unstubAllGlobals();
  });

  it('sends a signed-out visitor to the sign-in page, with the way back', async () => {
    const assign = at('/legal?x=1');
    window.fetch = signedOut('/login');
    installApiClient();
    await window.fetch('/api/workspaces');
    expect(assign).toHaveBeenCalledWith('/login?returnTo=%2Flegal%3Fx%3D1');
  });

  it('never redirects from the sign-in page itself, which would reload it forever', async () => {
    const assign = at('/login?returnTo=%2Fapp');
    window.fetch = signedOut('/login');
    installApiClient();
    const res = await window.fetch('/api/auth/me');
    expect(res.status).toBe(401);
    expect(assign).not.toHaveBeenCalled();
    expect(window.prompt).not.toHaveBeenCalled();
  });
});
