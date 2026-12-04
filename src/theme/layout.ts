/** Sidebar width in pixels, for the map camera. The value lives in tokens.css. */
export function getSidebarWidthPx(): number {
  const style = getComputedStyle(document.documentElement);
  return parseFloat(style.getPropertyValue('--sidebar-width')) * parseFloat(style.fontSize);
}
