/** A length from tokens.css, given in rem, converted to pixels for the map camera. */
function getRemTokenPx(name: string): number {
  const style = getComputedStyle(document.documentElement);
  return parseFloat(style.getPropertyValue(name)) * parseFloat(style.fontSize);
}

/** Sidebar width in pixels, for the map camera. */
export function getSidebarWidthPx(): number {
  return getRemTokenPx('--sidebar-width');
}

/** Room the sede panel takes on the right: its width plus its margin (right-8 = 2rem). */
export function getSedePanelSpacePx(): number {
  return getRemTokenPx('--sede-panel-width') + 2 * parseFloat(getComputedStyle(document.documentElement).fontSize);
}
