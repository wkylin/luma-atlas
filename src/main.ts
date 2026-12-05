// Paint the inline entrance before loading the application and its stylesheet.
let started = false;
function startApp() {
  if (started) return;
  started = true;
  void import('@/bootstrap').catch(() => {
    const message = document.getElementById('sky-entrance-message');
    const retry = document.getElementById('sky-entrance-retry');
    if (message) message.textContent = '星空加载失败，请重试。';
    if (retry) retry.hidden = false;
  });
}

if (document.visibilityState === 'hidden') {
  startApp();
} else {
  requestAnimationFrame(() => window.setTimeout(startApp, 0));
  // Animation frames may be throttled if the tab becomes hidden during startup.
  window.setTimeout(startApp, 150);
}
