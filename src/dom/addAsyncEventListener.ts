/**
 * Listen to events fired on elements that may currently not exist in the DOM
 *
 * @param elementSelector Selector for element(s) to match event target
 * @param listeners List of event types and related callback(s)
 * @param acceptBubbling Boolean switch to allow bubbling or accept only direct element match
 * @returns Cleanup function to remove the delegated listeners
 */
export const addAsyncEventListener = (
  elementSelector: string,
  listeners: Record<string, EventListener | EventListener[]>,
  acceptBubbling = true,
): (() => void) => {
  const removals: (() => void)[] = [];

  for (const [eventName, rawListeners] of Object.entries(listeners)) {
    if (!rawListeners) {
      continue;
    }

    const functionList = Array.isArray(rawListeners) ? rawListeners : [rawListeners];

    functionList.forEach((listener: EventListener) => {
      const handleEvent = (event: Event): void => {
        const target = event.target;
        if (!(target instanceof Element)) {
          return;
        }

        if (!acceptBubbling && target.matches(elementSelector)) {
          listener(event);
        } else if (acceptBubbling && target.closest(elementSelector)) {
          listener(event);
        }
      };

      document.addEventListener(eventName, handleEvent);
      removals.push(() => {
        document.removeEventListener(eventName, handleEvent);
      });
    });
  }

  return () => {
    removals.forEach((remove) => {
      remove();
    });
  };
};
