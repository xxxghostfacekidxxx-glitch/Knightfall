/* Decorative cabinet covers baked by the Knightfall artwork renderer at build time. */
(() => {
  "use strict";
  const COVER_IDS = [
    "ash-serpent", "cinder-archer", "cinder-chess", "cinder-crossing",
    "cinder-gauntlet", "cinder-hopper", "cinder-maze", "city-of-cinders",
    "crypt-labyrinth", "crypt-pairs", "crypt-smash", "marshland-marksman",
    "monster-mmo", "mutation-merge", "not-dead-yet", "roads-of-cinder"
  ];
  const mount = () => {
    const shelf = document.getElementById("game-shelf");
    if (!shelf) return;
    for (const id of COVER_IDS) {
      const card = shelf.querySelector('.cartridge-cabinet[data-game-id="' + id + '"]');
      if (!card || card.querySelector(".kf-arcade-cover-frame")) continue;
      const wrap = document.createElement("div");
      wrap.className = "kf-arcade-cover-frame";
      wrap.setAttribute("aria-hidden", "true");
      const portrait = document.createElement("img");
      portrait.width = 352;
      portrait.height = 148;
      portrait.className = "kf-arcade-cover";
      portrait.alt = "";
      portrait.loading = "lazy";
      portrait.decoding = "async";
      // Missing or offline cover art must never block the title or Play link.
      portrait.addEventListener("error", () => wrap.remove(), { once: true });
      portrait.src = "/assets/knightfall/cabinet-covers/" + id + ".webp";
      const label = document.createElement("span");
      label.className = "kf-arcade-cover-label";
      label.textContent = "KNIGHTFALL ORIGINAL ART";
      wrap.append(portrait, label);
      const heading = card.querySelector("h2,h3");
      if (heading) heading.before(wrap);
      else card.prepend(wrap);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
