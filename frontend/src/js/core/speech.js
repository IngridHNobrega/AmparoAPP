/**
 * Controle de leitura por voz usando Web Speech API.
 */
let speaking = false;

export function isSpeaking() {
  return speaking;
}

export function stopSpeech(onStateChange) {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  speaking = false;
  if (onStateChange) onStateChange(false);
}

export function speakText(text, { onUnsupported, onStateChange } = {}) {
  if (!window.speechSynthesis) {
    if (onUnsupported) onUnsupported();
    return;
  }

  if (speaking) {
    stopSpeech(onStateChange);
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 0.9;

  utterance.onstart = () => {
    speaking = true;
    if (onStateChange) onStateChange(true);
  };
  utterance.onend = () => {
    speaking = false;
    if (onStateChange) onStateChange(false);
  };
  utterance.onerror = () => {
    speaking = false;
    if (onStateChange) onStateChange(false);
  };

  speaking = true;
  if (onStateChange) onStateChange(true);
  window.speechSynthesis.speak(utterance);
}
