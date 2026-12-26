// Detail crops share the same work, credit and full-resolution download.
function showWorkViews(image, controls, work, startWithSheet = false) {
  controls.replaceChildren();
  if (!work.views) {
    image.src = work.image;
    image.alt = work.title;
    return;
  }

  const views = [...Object.entries(work.views), ['全图', work.image]];
  function select(index) {
    const [name, src] = views[index];
    image.src = src;
    image.alt = `${work.title} · ${name}`;
    Array.from(controls.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
  }
  views.forEach(([name], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.onclick = () => select(i);
    controls.append(button);
  });
  select(startWithSheet ? views.length - 1 : 0);
}
