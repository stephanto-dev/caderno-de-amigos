<script setup lang="ts">
import { onMounted, ref } from 'vue'
import NotebookCover from './NotebookCover.vue'

const emit = defineEmits<{ opened: [] }>()

const TABS_IN_MS = 300
const TURN_STARTS_AT_MS = 400
const TURN_MS = 1250
const SETTLE_MS = 380
const TURN_ENDS_AT_MS = TURN_STARTS_AT_MS + TURN_MS
const EASE_OUT = 'cubic-bezier(.2, .8, .2, 1)'
// Slow lift, quick swing through the middle, soft landing: how a cardboard cover falls open.
const TURN_EASING = 'cubic-bezier(.55, .05, .25, 1)'
// Same breakpoint as style.css: from here on the spiral runs down the middle of two pages.
const TWO_PAGE_SPREAD_QUERY = '(min-width: 1280px)'

const opening = ref<HTMLElement | null>(null)

/**
 * The login left this same cover in this same place, so the opening only turns it.
 * The cover swings on the spiral: upward when the spiral runs along the top,
 * to the left when it runs down the middle of two pages.
 */
onMounted(async () => {
  const cover = opening.value
  const book = cover?.closest<HTMLElement>('.book')
  if (!cover || !book) {
    emit('opened')
    return
  }
  const is_two_page_spread = window.matchMedia(TWO_PAGE_SPREAD_QUERY).matches
  await Promise.all([
    ...bring_in_book_around_cover(book),
    ...turn_cover_over(cover, book, is_two_page_spread),
  ].map((animation) => animation.finished))
  emit('opened')
})

/** The tabs and pages were not on the login; they show up while the cover still rests. */
function bring_in_book_around_cover(book: HTMLElement): Animation[] {
  const new_parts = book.querySelectorAll(':scope > .tabs, :scope > .page')
  return [...new_parts].map((part) => part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: TABS_IN_MS, easing: EASE_OUT }))
}

function turn_cover_over(cover: HTMLElement, book: HTMLElement, is_two_page_spread: boolean): Animation[] {
  const turn = { delay: TURN_STARTS_AT_MS, duration: TURN_MS, easing: TURN_EASING }
  const rotate = is_two_page_spread ? 'rotateY(-' : 'rotateX('
  const animations = [
    cover.animate(
      [{ transform: `${rotate}0deg)` }, { transform: `${rotate}90deg)` }, { transform: `${rotate}180deg)` }],
      { ...turn, fill: 'forwards' },
    ),
    animate_part(cover, '.shade-front', [{ opacity: 0 }, { opacity: .45, offset: .5 }, { opacity: .45 }], { ...turn, fill: 'forwards' }),
    animate_part(cover, '.shade-back', [{ opacity: .4 }, { opacity: .4, offset: .5 }, { opacity: 0 }], { ...turn, fill: 'both' }),
    animate_part(book, '.opening-shadow', [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0, offset: .65 }, { opacity: 0 }], { ...turn, fill: 'both' }),
  ]
  if (!is_two_page_spread) {
    // Past the spiral there is only desk, so the cover's inside fades as it leaves.
    animations.push(animate_part(cover, '.face-back', [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { ...turn, fill: 'forwards' }))
    return animations
  }
  const page_left = book.querySelector('.page-left')
  const hidden_left_half = { clipPath: 'inset(-50px -50px -50px 50%)' }
  return [
    ...animations,
    // Starts where .book-closed left the login, then centers the opened spread.
    book.animate([{ transform: 'translateX(var(--closed-book-shift))' }, { transform: 'translateX(0)' }], { ...turn, fill: 'backwards' }),
    // The left half stays hidden until the cover lies on top of it.
    ...(page_left ? [page_left.animate([hidden_left_half, hidden_left_half], { duration: TURN_ENDS_AT_MS })] : []),
    // The cover's blank inside fades, and the board seems to get written on it.
    animate_part(cover, '.face-back', [{ opacity: 1 }, { opacity: 0 }], {
      delay: TURN_ENDS_AT_MS, duration: SETTLE_MS, easing: EASE_OUT, fill: 'forwards',
    }),
  ]
}

function animate_part(root: HTMLElement, selector: string, keyframes: Keyframe[], timing: KeyframeAnimationOptions): Animation {
  const part = root.querySelector(selector)
  if (!part) throw new Error(`Notebook opening is missing ${selector}`)
  return part.animate(keyframes, timing)
}
</script>

<template>
  <div class="book-cover-slot opening-shadow" aria-hidden="true"></div>
  <div class="book-cover-slot opening-stage" aria-hidden="true">
    <div ref="opening" class="notebook-opening">
      <NotebookCover class="face">
        <div class="shade shade-front"></div>
      </NotebookCover>
      <div class="face face-back paper-lined margin-line">
        <div class="shade shade-back"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.opening-shadow,
.opening-stage { pointer-events: none; }
.opening-shadow {
  /* On the page, under the cover. */
  z-index: 2;
  opacity: 0;
  border-radius: var(--radius-md);
  background: linear-gradient(to bottom, rgb(43 36 32 / 45%), transparent 70%);
}
.opening-stage { perspective: 2400px; }
.notebook-opening {
  position: absolute;
  inset: 0;
  transform-origin: top center;
  transform-style: preserve-3d;
}
.face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
}
.face-back {
  --margin-line-x: 36px;
  overflow: hidden;
  border-radius: var(--radius-md);
  transform: rotateX(180deg);
}
.shade {
  position: absolute;
  inset: 0;
  z-index: 4;
  background: var(--ink);
  opacity: 0;
  pointer-events: none;
}
@media (min-width: 1024px) {
  .face-back { --margin-line-x: 56px; }
}
@media (min-width: 1280px) {
  .opening-shadow { background: linear-gradient(to right, rgb(43 36 32 / 45%), transparent 70%); }
  .notebook-opening { transform-origin: left center; }
  .face-back {
    border-radius: 10px 0 0 10px;
    transform: rotateY(180deg);
  }
}
</style>
