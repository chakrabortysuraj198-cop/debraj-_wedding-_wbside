const pages = document.querySelectorAll(".page");
const prev = document.getElementById("prev");
const next = document.getElementById("next");
const counter = document.getElementById("counter");

const numbers = ["à§§", "à§¨", "à§©", "à§ª"];
let currentPage = 0;

function showPage(index) {
  if (index < 0 || index >= pages.length) return;

  pages.forEach((page, i) => {
    page.classList.toggle("active", i === index);
  });

  currentPage = index;
  document.body.dataset.page = String(index + 1);
  if (counter) counter.textContent = numbers[index] + " / à§ª";

  prev.disabled = index === 0;
  next.disabled = index === pages.length - 1;
}

next.addEventListener("click", () => {
  showPage(currentPage + 1);
});

prev.addEventListener("click", () => {
  showPage(currentPage - 1);
});

// à¦®à§‹à¦¬à¦¾à¦‡à¦²à§‡à¦° à¦¸à§‹à¦¯à¦¼à¦¾à¦‡à¦ª à¦¬à§à¦¯à¦¬à¦¸à§à¦¥à¦¾
let startX = 0;
const book = document.querySelector(".book");

book.addEventListener("touchstart", (event) => {
  startX = event.changedTouches[0].clientX;
}, { passive: true });

book.addEventListener("touchend", (event) => {
  const endX = event.changedTouches[0].clientX;
  const difference = endX - startX;

  if (Math.abs(difference) < 50) return;

  if (difference < 0) {
    showPage(currentPage + 1);
  } else {
    showPage(currentPage - 1);
  }
}, { passive: true });

const music = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");
if (music) {
  const updateMusicButton = () => {
    if (!musicToggle) return;
    const playing = !music.paused;
    musicToggle.textContent = playing ? "♫ গান বন্ধ করুন" : "♫ গান চালু করুন";
    musicToggle.setAttribute("aria-pressed", String(playing));
  };

  music.volume = 1;
  music.muted = false;
  music.addEventListener("play", updateMusicButton);
  music.addEventListener("pause", updateMusicButton);
  music.play().catch(() => {});

  if (musicToggle) {
    musicToggle.addEventListener("click", async () => {
      if (music.paused) {
        try { await music.play(); } catch (error) { updateMusicButton(); }
      } else {
        music.pause();
      }
      updateMusicButton();
    });
  }
}

showPage(0);
const photoEditor = document.querySelector(".photo-editor");
const photoEditMode = new URLSearchParams(window.location.search).get("edit") === "1";
if (photoEditor) photoEditor.hidden = !photoEditMode;

const photoSlots = [
  { key: "wedding-card-groom-photo-v2", input: "groomPhotoInput", image: "groomPhoto" },
  { key: "wedding-card-bride-photo-v2", input: "bridePhotoInput", image: "bridePhoto" }
];

function showPortrait(image, data) {
  if (!image || !data) return;
  image.src = data;
  image.closest(".portrait-art").classList.add("photo-loaded");
}

async function compressPortrait(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.84));
  if (!blob) throw new Error("Could not process image");
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

photoSlots.forEach(slot => {
  const image = document.getElementById(slot.image);
  const input = document.getElementById(slot.input);
  const saved = localStorage.getItem(slot.key);
  if (saved) showPortrait(image, saved);
  if (!input) return;
  input.addEventListener("change", async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Choose an image file.");
      input.value = "";
      return;
    }
    try {
      const data = await compressPortrait(file);
      localStorage.setItem(slot.key, data);
      showPortrait(image, data);
    } catch (error) {
      alert("Could not save this photo. Please choose another image.");
    }
  });
});

const downloadPermanentCard = document.getElementById("downloadPermanentCard");
if (downloadPermanentCard) {
  downloadPermanentCard.addEventListener("click", () => {
    photoSlots.forEach(slot => {
      const image = document.getElementById(slot.image);
      const data = image && image.src.startsWith("data:image/") ? image.src : localStorage.getItem(slot.key);
      if (image && data) image.setAttribute("src", data);
    });
    const copy = document.documentElement.cloneNode(true);
    copy.querySelector(".photo-editor")?.remove();
    const file = new Blob(["<!DOCTYPE html>\n" + copy.outerHTML], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "wedding-card-permanent.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}



