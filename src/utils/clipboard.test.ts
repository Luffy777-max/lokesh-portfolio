import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyToClipboard } from './clipboard';

const setClipboard = (value: unknown) => {
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true });
};

const setExecCommand = (impl: () => boolean) => {
  Object.defineProperty(document, 'execCommand', { value: vi.fn(impl), configurable: true });
};

afterEach(() => {
  setClipboard(undefined);
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('copyToClipboard', () => {
  it('prefers the async clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    setExecCommand(() => true);

    await expect(copyToClipboard('hello')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(document.querySelectorAll('textarea')).toHaveLength(0);
  });

  it('falls back to execCommand when the async API rejects', async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('blocked')) });
    setExecCommand(() => true);

    await expect(copyToClipboard('hello')).resolves.toBe(true);
    expect(document.querySelectorAll('textarea')).toHaveLength(0);
  });

  it('reports failure without leaving the scratch textarea behind', async () => {
    setClipboard(undefined);
    setExecCommand(() => {
      throw new Error('execCommand exploded');
    });

    await expect(copyToClipboard('hello')).resolves.toBe(false);
    expect(document.querySelectorAll('textarea')).toHaveLength(0);
  });

  it('returns false when the fallback copy is refused', async () => {
    setClipboard(undefined);
    setExecCommand(() => false);

    await expect(copyToClipboard('hello')).resolves.toBe(false);
    expect(document.querySelectorAll('textarea')).toHaveLength(0);
  });
});
