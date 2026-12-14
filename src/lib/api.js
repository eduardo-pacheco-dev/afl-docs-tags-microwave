function gsRun(fn, ...args) {
  return new Promise((resolve, reject) => {
    if (!window.google || !google.script || !google.script.run) {
      reject(new Error('API do Apps Script indisponível. Abra o app pela URL publicada.'));
      return;
    }
    google.script.run
      .withSuccessHandler(resolve)
      .withFailureHandler((error) => reject(new Error(cleanError(error))))
      [fn](...args);
  });
}

function cleanError(error) {
  const message = error && error.message ? error.message : String(error || 'Erro inesperado.');
  return message.replace(/^Exception:\s*/i, '');
}


export { gsRun, cleanError };
