<template>
  <div class="cover">
    <header class="cover-heading">
      <h1>Caderno de amigos</h1>
      <p>seu ritmo com as pessoas que importam</p>
    </header>
    <slot />
  </div>
</template>

<style scoped>
/* The spiral belongs to the book (.spiral-top / .spiral-center), so the cover only leaves room for it. */
.cover {
  box-sizing: border-box;
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  display: flex;
  flex-direction: column;
  gap: var(--notebook-line);
  padding: 2.75rem 1.25rem 2rem;
  border: 1px solid rgba(43, 36, 32, .4);
  border-radius: var(--radius-md);
  background: var(--tab-green);
  box-shadow: inset 0 10px 18px -12px rgba(43, 36, 32, .2), var(--shadow-page);
}
/* Crease where the cardboard bends next to the spiral. */
.cover::before {
  content: '';
  position: absolute;
  top: 22px;
  right: 0;
  left: 0;
  height: 2px;
  background: rgba(43, 36, 32, .14);
}
.cover-heading { position: relative; text-align: center; }
.cover-heading h1 {
  margin: 0;
  color: var(--ink);
  font: 700 clamp(1.35rem, 4.8vw, 1.75rem)/1.15 var(--font-title);
}
.cover-heading p {
  margin: 4px 0 0;
  color: var(--pen-ink);
  font: 500 clamp(1rem, 3.2vw, 1.2rem)/1.2 var(--font-handwriting);
}
@media (min-width: 768px) {
  .cover { padding: 3.5rem 2rem 2rem; }
  .cover-heading h1 { font-size: 1.9rem; }
  .cover-heading p { font-size: 1.25rem; }
}
@media (min-width: 1280px) {
  .cover {
    padding: 3rem 2rem 2rem 3rem;
    border-radius: 0 10px 10px 0;
    box-shadow: inset 10px 0 18px -12px rgba(43, 36, 32, .2), var(--shadow-page);
  }
  .cover::before { top: 0; bottom: 0; left: 24px; width: 2px; height: auto; }
}
</style>
