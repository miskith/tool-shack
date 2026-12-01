import type {
  TCreateElementNode,
  TCreateElementProps,
  TCreateElementPropsFor,
} from './types/createElement.js';

/**
 * Method for creating Node element and assigning multiple parameters, event listeners & children in one method call.
 * A known tag name selects that element's properties, so `input` accepts `type`, `checked`, and `disabled`.
 * An explicit element type does the same for a string tag: `createElement<HTMLInputElement>(tag, props)`.
 *
 * @param tagName Node tag name
 * @param props List of attributes, event listeners or/and children to assign to the newly created element
 * @returns Created element; known HTML tags infer their specific element type
 */
export function createElement<T extends HTMLElement | string>(
  tagName: T extends HTMLElement ? string : T,
  props?: TCreateElementPropsFor<T>,
): TCreateElementNode<T>;

/**
 * Creates the element and assigns properties.
 *
 * @param tagName Node tag name
 * @param props List of attributes, event listeners or/and children to assign to the newly created element
 * @returns Created element
 */
export function createElement(
  tagName: string,
  props?: TCreateElementProps<HTMLElement>,
): HTMLElement {
  const element = document.createElement(tagName);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined) {
        continue;
      }

      if (key === 'role') {
        if (value !== null) {
          element.setAttribute(key, value as string);
        }
      } else if (key === 'aria') {
        if (props.aria) {
          for (const [ariaKey, ariaValue] of Object.entries(props.aria)) {
            if (ariaValue !== undefined) {
              element.setAttribute(`aria-${ariaKey}`, ariaValue as string);
            }
          }
        }
      } else if (key === 'style') {
        if (props.style) {
          Object.assign(element.style, props.style);
        }
      } else if (key === 'children') {
        if (props.children) {
          const fragment = document.createDocumentFragment();
          for (const child of props.children) {
            if (typeof child === 'string') {
              fragment.appendChild(document.createTextNode(child));
            } else {
              fragment.appendChild(child);
            }
          }
          element.appendChild(fragment);
        }
      } else if (key === 'listeners') {
        if (props.listeners) {
          for (const [eventName, rawListeners] of Object.entries(props.listeners)) {
            if (!rawListeners) {
              continue;
            }

            const functionList = Array.isArray(rawListeners) ? rawListeners : [rawListeners];

            functionList.forEach((listener: EventListenerOrEventListenerObject) =>
              element.addEventListener(eventName, listener),
            );
          }
        }
      } else if (key === 'dataset') {
        if (props.dataset) {
          Object.assign(element.dataset, props.dataset);
        }
      } else {
        (element as unknown as Record<string, unknown>)[key] = value;
      }
    }
  }

  return element;
}
