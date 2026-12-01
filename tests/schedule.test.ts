import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { debounce, retry, runAnimation, runAsync, sleep, throttle } from '../src/schedule/index.js';

describe('schedule utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('debounce', () => {
    it('delays invoking fn until delay has elapsed', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 200);

      debounced('a');
      debounced('b');
      debounced('c');

      expect(fn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(199);
      expect(fn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(fn).toHaveBeenCalledTimes(1);
      expect(fn).toHaveBeenCalledWith('c');
    });

    it('cancels pending invocation', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 200);

      debounced('a');
      debounced.cancel();

      vi.advanceTimersByTime(300);
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('throttle', () => {
    it('throttles invocations to at most once per limit window', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 200);

      throttled(1);
      expect(fn).toHaveBeenCalledWith(1);
      expect(fn).toHaveBeenCalledTimes(1);

      throttled(2);
      throttled(3);
      expect(fn).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(200);
      expect(fn).toHaveBeenCalledTimes(2);
      expect(fn).toHaveBeenCalledWith(3);
    });

    it('cancels pending trailing call', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 200);

      throttled(1);
      throttled(2);
      throttled.cancel();

      vi.advanceTimersByTime(300);
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('debounce and throttle typing', () => {
    it('accepts ordinary typed callbacks and preserves argument types', () => {
      const expectType = <T>(_value: T): void => undefined;
      const callback = (_value: string, _count: number): boolean => true;

      const debounced = debounce(callback);
      debounced('x', 1);
      expectType<() => void>(debounced.cancel);
      // @ts-expect-error -- wrong argument types
      debounced(123, 'wrong');

      const throttled = throttle(callback);
      throttled('x', 1);
      expectType<() => void>(throttled.cancel);
      // @ts-expect-error -- wrong argument types
      throttled(123, 'wrong');
    });
  });

  describe('sleep', () => {
    it('resolves after specified milliseconds', async () => {
      const promise = sleep(500);
      let resolved = false;
      promise.then(() => {
        resolved = true;
      });

      expect(resolved).toBe(false);
      await vi.advanceTimersByTimeAsync(500);
      expect(resolved).toBe(true);
    });
  });

  describe('retry', () => {
    it('resolves immediately on first success', async () => {
      const fn = vi.fn().mockResolvedValue('success');
      const result = await retry(fn, { retries: 2, delay: 100 });

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('retries until success within retry limit', async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail 1'))
        .mockRejectedValueOnce(new Error('fail 2'))
        .mockResolvedValue('eventual success');

      const promise = retry(fn, { retries: 3, delay: 50, backoff: false });
      await vi.advanceTimersByTimeAsync(200);
      const result = await promise;

      expect(result).toBe('eventual success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('throws last error after exceeding max retries', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('permanent error'));

      const promise = retry(fn, { retries: 2, delay: 50, backoff: false });
      const expectation = expect(promise).rejects.toThrow('permanent error');
      await vi.advanceTimersByTimeAsync(200);
      await expectation;

      expect(fn).toHaveBeenCalledTimes(3);
    });
  });

  describe('runAnimation', () => {
    it('starts animation loop, forwards timestamp, and allows stopping cleanly', () => {
      let rafCount = 0;
      const queuedCallbacks = new Map<number, FrameRequestCallback>();
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        rafCount++;
        queuedCallbacks.set(rafCount, cb);
        return rafCount;
      });
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
        queuedCallbacks.delete(id);
      });

      try {
        const fn = vi.fn();
        const { stopAnimation, startAnimation } = runAnimation(fn, true);

        expect(rafSpy).toHaveBeenCalledTimes(1);

        // Execute first frame
        queuedCallbacks.get(1)?.(16.5);
        expect(fn).toHaveBeenCalledWith(16.5);
        expect(rafSpy).toHaveBeenCalledTimes(2);

        stopAnimation();
        expect(cancelSpy).toHaveBeenCalledWith(2);

        // Stopping again is a no-op
        stopAnimation();
        expect(cancelSpy).toHaveBeenCalledTimes(1);

        // Start again
        startAnimation();
        expect(rafSpy).toHaveBeenCalledTimes(3);

        stopAnimation();
      } finally {
        rafSpy.mockRestore();
        cancelSpy.mockRestore();
      }
    });

    it('does not schedule another frame or cancel current frame if stopped inside callback', () => {
      let queuedCallback: FrameRequestCallback | null = null;
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        queuedCallback = cb;
        return 1;
      });
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

      try {
        const controls = runAnimation(() => {
          controls.stopAnimation();
        }, true);

        queuedCallback?.(32);
        expect(rafSpy).toHaveBeenCalledTimes(1);
        expect(cancelSpy).not.toHaveBeenCalled();
      } finally {
        rafSpy.mockRestore();
        cancelSpy.mockRestore();
      }
    });

    it('does not schedule duplicate frames if restarted inside callback', () => {
      let rafCount = 0;
      const queuedCallbacks = new Map<number, FrameRequestCallback>();
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        rafCount++;
        queuedCallbacks.set(rafCount, cb);
        return rafCount;
      });
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

      try {
        const controls = runAnimation(() => {
          controls.stopAnimation();
          controls.startAnimation();
        }, true);

        queuedCallbacks.get(1)?.(16);
        expect(rafSpy).toHaveBeenCalledTimes(2);

        controls.stopAnimation();
        expect(cancelSpy).toHaveBeenCalledWith(2);
      } finally {
        rafSpy.mockRestore();
        cancelSpy.mockRestore();
      }
    });
  });

  describe('runAsync', () => {
    it('runs sync and async callbacks, awaits promises, and revokes the Blob URL', async () => {
      const blobs = new Map<string, Blob>();
      const createObjectURLMock = vi.fn((blob: Blob) => {
        const url = `blob:worker-${blobs.size + 1}`;
        blobs.set(url, blob);
        return url;
      });
      const revokeObjectURLMock = vi.fn();
      const terminateSpy = vi.fn();

      class MockWorker {
        onmessage: ((event: MessageEvent) => void) | null = null;
        onerror: ((event: ErrorEvent) => void) | null = null;
        onmessageerror: ((event: MessageEvent) => void) | null = null;

        constructor(url: string) {
          const blob = blobs.get(url);
          if (!blob) {
            throw new Error('Missing blob');
          }

          void blob.text().then((source) => {
            const postMessage = (data: unknown): void => {
              this.onmessage?.({ data } as MessageEvent);
            };
            const runner = new Function('postMessage', source) as (
              postMessage: (data: unknown) => void,
            ) => void;
            runner(postMessage);
          });
        }

        terminate(): void {
          terminateSpy();
        }
      }

      vi.stubGlobal('Worker', MockWorker);
      const originalCreate = URL.createObjectURL;
      const originalRevoke = URL.revokeObjectURL;
      URL.createObjectURL = createObjectURLMock;
      URL.revokeObjectURL = revokeObjectURLMock;

      try {
        const syncResult = await runAsync(() => 21 * 2);
        expect(syncResult).toBe(42);
        expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:worker-1');
        expect(terminateSpy).toHaveBeenCalledTimes(1);

        const asyncResult = await runAsync(async () => Promise.resolve('async-ok'));
        expect(asyncResult).toBe('async-ok');
        expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:worker-2');
        expect(terminateSpy).toHaveBeenCalledTimes(2);

        await expect(
          runAsync(async () => {
            throw new Error('boom');
          }),
        ).rejects.toThrow('boom');
        expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:worker-3');
        expect(terminateSpy).toHaveBeenCalledTimes(3);
      } finally {
        vi.unstubAllGlobals();
        URL.createObjectURL = originalCreate;
        URL.revokeObjectURL = originalRevoke;
      }
    });

    it('rejects and cleans up if posting a non-cloneable result throws DataCloneError', async () => {
      const blobs = new Map<string, Blob>();
      const createObjectURLMock = vi.fn((blob: Blob) => {
        const url = `blob:worker-clone-${blobs.size + 1}`;
        blobs.set(url, blob);
        return url;
      });
      const revokeObjectURLMock = vi.fn();
      const terminateSpy = vi.fn();

      class CloningMockWorker {
        onmessage: ((event: MessageEvent) => void) | null = null;
        onerror: ((event: ErrorEvent) => void) | null = null;
        onmessageerror: ((event: MessageEvent) => void) | null = null;

        constructor(url: string) {
          const blob = blobs.get(url);
          if (!blob) {
            throw new Error('Missing blob');
          }

          void blob.text().then((source) => {
            const postMessage = (data: unknown): void => {
              const cloned = structuredClone(data);
              this.onmessage?.({ data: cloned } as MessageEvent);
            };
            const runner = new Function('postMessage', source) as (
              postMessage: (data: unknown) => void,
            ) => void;
            runner(postMessage);
          });
        }

        terminate(): void {
          terminateSpy();
        }
      }

      vi.stubGlobal('Worker', CloningMockWorker);
      const originalCreate = URL.createObjectURL;
      const originalRevoke = URL.revokeObjectURL;
      URL.createObjectURL = createObjectURLMock;
      URL.revokeObjectURL = revokeObjectURLMock;

      try {
        await expect(runAsync(() => () => 123)).rejects.toThrow();
        expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:worker-clone-1');
        expect(terminateSpy).toHaveBeenCalledTimes(1);
      } finally {
        vi.unstubAllGlobals();
        URL.createObjectURL = originalCreate;
        URL.revokeObjectURL = originalRevoke;
      }
    });

    it('revokes the Blob URL if Worker construction throws', async () => {
      const createObjectURLMock = vi.fn().mockReturnValue('blob:worker-fail');
      const revokeObjectURLMock = vi.fn();

      vi.stubGlobal(
        'Worker',
        class {
          constructor() {
            throw new Error('Worker blocked');
          }
        },
      );
      const originalCreate = URL.createObjectURL;
      const originalRevoke = URL.revokeObjectURL;
      URL.createObjectURL = createObjectURLMock;
      URL.revokeObjectURL = revokeObjectURLMock;

      try {
        await expect(runAsync(() => 1)).rejects.toThrow('Worker blocked');
        expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:worker-fail');
      } finally {
        vi.unstubAllGlobals();
        URL.createObjectURL = originalCreate;
        URL.revokeObjectURL = originalRevoke;
      }
    });
  });
});
