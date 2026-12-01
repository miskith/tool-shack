type TWorkerMessage<T> = { ok: true; value: T } | { ok: false; error: unknown };

/**
 * Run a function in a Web Worker by serializing its source into a Blob URL
 *
 * Closures, imports, and `this` are not available. Returned promises are awaited before posting the result.
 *
 * @param workerFunction Function whose source is run in the worker
 * @returns Promise of the posted result
 */
export const runAsync = <T>(workerFunction: () => T | Promise<T>): Promise<T> => {
  const blob = new Blob(
    [
      `Promise.resolve()
        .then(() => (${workerFunction})())
        .then((value) => postMessage({ ok: true, value }))
        .catch((error) => {
          try {
            postMessage({ ok: false, error });
          } catch {
            postMessage({ ok: false, error: String(error) });
          }
        });`,
    ],
    { type: 'text/javascript' },
  );
  const url = URL.createObjectURL(blob);

  let worker: Worker;
  try {
    worker = new Worker(url);
  } catch (error) {
    URL.revokeObjectURL(url);
    return Promise.reject(error);
  }

  return new Promise<T>((resolve, reject) => {
    let cleanedUp = false;
    const cleanup = (): void => {
      if (cleanedUp) {
        return;
      }
      cleanedUp = true;
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    worker.onmessage = ({ data }: MessageEvent<TWorkerMessage<T>>) => {
      cleanup();
      if (data.ok) {
        resolve(data.value);
      } else {
        reject(data.error);
      }
    };

    worker.onerror = (error: ErrorEvent) => {
      cleanup();
      reject(error);
    };

    worker.onmessageerror = (error: MessageEvent) => {
      cleanup();
      reject(error);
    };
  });
};
