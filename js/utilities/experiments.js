document.addEventListener('keydown', function(event) {
  if (
    !event.repeat &&
    event.ctrlKey &&
    event.altKey &&
    event.shiftKey &&
    event.code === 'KeyN'
  ) {
    event.preventDefault();
    window.experimentalMode = !window.experimentalMode;
  }
});
function syncExperimentalClass() {
    document.body.classList.toggle("experimental-mode", Boolean(window.experimentalMode));
    requestAnimationFrame(syncExperimentalClass);
}

syncExperimentalClass();