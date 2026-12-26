for (const story of document.querySelectorAll('[data-major-story]')) {
  const steps = [...story.querySelectorAll('[data-story-step]')];
  const panels = story.querySelectorAll('[data-story-panel]');
  const context = story.querySelector('[data-story-context]');
  const next = story.querySelector('[data-story-next]');
  const progress = story.querySelector('[data-story-progress]');
  let active = 1;

  function chooseStep(number) {
    active = number;
    for (const button of steps) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.storyStep) === number));
    }
    for (const panel of panels) panel.hidden = Number(panel.dataset.storyPanel) !== number;
    progress.textContent = `${number} / ${steps.length}`;
    next.textContent = number === steps.length ? next.dataset.restart : next.dataset.next;
  }

  function compare() {
    const scenario = context.checked ? 'full' : 'short';
    for (const fragment of story.querySelectorAll('[data-story-case]')) {
      fragment.hidden = fragment.dataset.storyCase !== scenario;
    }
  }

  for (const button of steps) {
    button.addEventListener('click', () => chooseStep(Number(button.dataset.storyStep)));
  }
  context.addEventListener('change', compare);
  next.addEventListener('click', () => chooseStep(active % steps.length + 1));
  chooseStep(active);
  compare();
  for (const el of story.querySelectorAll('.mi-steps, .mi-advance, .mi-context')) el.hidden = false;
}
