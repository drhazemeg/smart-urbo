const OVERFLOW_REGEX = /(auto|scroll)/;

export function getScrollParent(element: HTMLElement | null): HTMLElement | null {
  if (!element) return null;

  let parent: HTMLElement | null = element.parentElement;

  while (parent) {
    const style = getComputedStyle(parent);
    const overflowY = style.overflowY;
    const overflowX = style.overflowX;

    if (OVERFLOW_REGEX.test(overflowY) || OVERFLOW_REGEX.test(overflowX)) {
      return parent;
    }

    parent = parent.parentElement;
  }

  return null;
}
