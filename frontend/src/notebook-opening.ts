import { reactive } from 'vue'

/**
 * Tells the open book that the login cover was just left on top of it, so the
 * book swings that cover open instead of cutting from one screen to the other.
 */
export const notebook_opening_state = reactive({ is_opening: false })

/** jsdom has no Web Animations API, and some people ask the system for less motion. */
export function can_animate_notebook_for_browser(): boolean {
  return typeof Element.prototype.animate === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
