const gallery = document.getElementById("gallery");
const viewer = document.getElementById("viewer");
const full = document.getElementById("full");
let current = 0;

function show(index) {
  current = (index + photos.length) % photos.length;
  full.src = `photos/${photos[current].file}`;
  full.alt = photos[current].alt;
}

if (photos.length) gallery.replaceChildren();

photos.forEach((photo, index) => {
  const button = document.createElement("button");
  button.style.setProperty("--ratio", photo.width / photo.height);
  button.setAttribute("aria-label", `Open ${photo.alt || `photo ${index + 1}`}`);
  const img = new Image();
  img.loading = "lazy";
  img.alt = photo.alt;
  img.src = `photos/small/${photo.file}`;
  button.append(img);
  button.onclick = () => { show(index); viewer.showModal(); };
  gallery.append(button);
});

document.getElementById("prev").onclick = () => show(current - 1);
document.getElementById("next").onclick = () => show(current + 1);
document.getElementById("close").onclick = () => viewer.close();
viewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") show(current - 1);
  if (event.key === "ArrowRight") show(current + 1);
});
