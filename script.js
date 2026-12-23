const musicButton = document.querySelector("#music-button");
const musicPanel = document.querySelector("#music-panel");
const closeMusicButton = document.querySelector("#close-music");
const audioInput = document.querySelector("#audio-file");
const audioPlayer = document.querySelector("#audio-player");
const fileLabel = document.querySelector("#file-label");
const musicNote = document.querySelector("#music-note");
const responseMessage = document.querySelector("#response-message");
const toast = document.querySelector("#toast");
const letterDate = document.querySelector("#letter-date");
const openingScreen = document.querySelector("#opening-screen");
const openingHint = document.querySelector("#opening-hint");
const openEnvelopeButton = document.querySelector("#open-envelope");
const pageContent = document.querySelector("#page-content");
const letterPage = document.querySelector("#letter-page");
const questionPage = document.querySelector("#question-page");

let selectedAudioUrl = null;
let toastTimeout = null;
let hasAvailableTrack = false;

letterDate.textContent = new Intl.DateTimeFormat(undefined, {
  month: "long",
  year: "numeric",
}).format(new Date());

audioPlayer.src = "perfect-instrumental.mp3";
audioPlayer.load();

audioPlayer.addEventListener("canplay", () => {
  hasAvailableTrack = true;
  if (!selectedAudioUrl && !openingScreen.hidden) startMusic();
});

function setMusicPanelOpen(isOpen) {
  musicPanel.hidden = !isOpen;
  musicButton.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) audioInput.focus();
  else musicButton.focus();
}

musicButton.addEventListener("click", () => {
  setMusicPanelOpen(musicPanel.hidden);
});

closeMusicButton.addEventListener("click", () => {
  setMusicPanelOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !musicPanel.hidden) {
    setMusicPanelOpen(false);
  }
});

audioInput.addEventListener("change", () => {
  const file = audioInput.files && audioInput.files[0];
  if (!file) return;

  if (selectedAudioUrl) URL.revokeObjectURL(selectedAudioUrl);
  selectedAudioUrl = URL.createObjectURL(file);
  audioPlayer.src = selectedAudioUrl;
  hasAvailableTrack = true;
  audioPlayer.hidden = false;
  fileLabel.textContent = file.name;
  musicNote.textContent = "Ready to play. Your selection stays on this device and isn’t uploaded.";
  startMusic();
});

audioPlayer.addEventListener("error", () => {
  hasAvailableTrack = false;
  if (selectedAudioUrl) {
    musicNote.textContent = "This audio file couldn’t be played. Try choosing another audio file.";
  } else {
    musicNote.textContent = "Add perfect-instrumental.mp3 to the folder, or choose a licensed file here.";
    openingHint.textContent = "Add the instrumental file to this folder before sharing.";
  }
});

document.querySelector("#yes-button").addEventListener("click", () => {
  responseMessage.textContent = "You just made my whole heart smile. I can’t wait to ask you properly. ♡";
  showToast("A little yes to remember. ♡");
});

document.querySelector("#time-button").addEventListener("click", () => {
  responseMessage.textContent = "Of course. Take all the time you need — I’ll be here, and we can talk whenever you’re ready.";
});

document.querySelector("#next-page").addEventListener("click", () => {
  showPage(questionPage, document.querySelector("#question-title"));
});

document.querySelector("#back-to-letter").addEventListener("click", () => {
  showPage(letterPage, document.querySelector("#page-title"));
});

openEnvelopeButton.addEventListener("click", () => {
  if (hasAvailableTrack) {
    startMusic();
    return;
  }

  openingHint.textContent = "Choose your licensed instrumental, and it’ll play as your letter opens.";
  musicPanel.hidden = false;
  musicButton.setAttribute("aria-expanded", "true");
  audioInput.click();
});

function openLetter() {
  if (openingScreen.hidden || openingScreen.classList.contains("opening")) return;
  openingScreen.classList.add("opening");
  pageContent.inert = false;
  window.setTimeout(() => {
    openingScreen.hidden = true;
    musicPanel.hidden = true;
    musicButton.setAttribute("aria-expanded", "false");
  }, 650);
}

function showPage(activePage, focusTarget) {
  letterPage.hidden = activePage !== letterPage;
  questionPage.hidden = activePage !== questionPage;
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  focusTarget.focus({ preventScroll: true });
}

function startMusic() {
  if (!hasAvailableTrack) return;
  audioPlayer.play().then(() => {
    if (!openingScreen.hidden) openLetter();
  }).catch(() => {
    musicNote.textContent = "Press play to start your selected track.";
    if (!openingScreen.hidden) {
      openingHint.textContent = "Tap the envelope to start the music and open your letter.";
    }
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 3500);
}

window.addEventListener("pagehide", () => {
  if (selectedAudioUrl) URL.revokeObjectURL(selectedAudioUrl);
});
