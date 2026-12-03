/* One authenticated/public request supplies all cards and the arcade overview. */
(() => {
  "use strict";
  const root = document.getElementById("arcade-leaderboards");
  const shelf = document.getElementById("game-shelf");
  if (!root || !shelf) return;
  const refresh = document.getElementById("arcade-lb-refresh");
  const status = document.getElementById("arcade-lb-status");
  const summary = document.getElementById("arcade-lb-summary");
  const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const validKey = key => typeof key === "string" && /^[a-z0-9-]{1,90}$/.test(key);
  const currentKey = () => new URLSearchParams(location.search).get("board");
  const deepLinked = () => validKey(currentKey()) || location.hash === "#arcade-leaderboards";
  const cards = new Map();
  for (const card of shelf.querySelectorAll(".cartridge-cabinet[data-game-id]")) {
    const id = card.dataset.gameId;
    if (validKey(id)) cards.set(id, card);
  }
  const cardBoards = new Map();
  const boardViews = new Map();
  let lastLoaded = 0;
  let loading = false;
  let started = false;
  let visible = false;
  let handledLink = null;
  let linkEpoch = 0;

  function node(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }
  function rowName(row) {
    return row.displayName || row.username || "Arcade player";
  }
  function buildBoards(entries, signedIn) {
    const boards = new Map();
    for (const raw of entries) {
      if (!raw || !validKey(raw.game_key) || raw.place == null || raw.best_score == null || raw.player_count == null) continue;
      const place = Number(raw.place);
      const score = Number(raw.best_score);
      const players = Number(raw.player_count);
      if (!Number.isSafeInteger(place) || place < 1 ||
          !Number.isSafeInteger(score) || score < 0 ||
          !Number.isSafeInteger(players) || players < place) continue;
      let board = boards.get(raw.game_key);
      if (!board) {
        board = { key: raw.game_key, players, top: new Map(), mine: null };
        boards.set(raw.game_key, board);
      }
      const row = { place, score, displayName: String(raw.display_name || "").trim(),
        username: String(raw.username || "").trim(), mine: signedIn && Number(raw.is_mine) === 1 };
      if (place <= 3 && !board.top.has(place)) board.top.set(place, row);
      if (row.mine) board.mine = row;
      board.players = Math.max(board.players, players);
    }
    return new Map([...boards].filter(([, board]) => board.top.has(1)));
  }

  function makeView(card, gameId) {
    const panel = node("details", "arcade-card-scores");
    const toggle = node("summary");
    const leaderText = node("span", "arcade-card-score-leader");
    const personalText = node("span", "arcade-card-score-personal");
    const list = node("ol", "arcade-card-ranking");
    toggle.append(leaderText, personalText);
    panel.append(toggle, list);
    const actions = card.querySelector(".flat-actions");
    if (actions) actions.before(panel);
    else card.append(panel);
    // Only direct user interaction changes the shareable query; opening a
    // panel from a shared URL must not replace that URL with a legacy alias.
    toggle.addEventListener("click", () => {
      const game = cardBoards.get(gameId);
      if (!game) return;
      const url = new URL(location.href);
      if (!panel.open) url.searchParams.set("board", game.key);
      else if (findCardId(currentKey()) === gameId) url.searchParams.delete("board");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      handledLink = currentKey();
    });
    return { panel, leaderText, personalText, list };
  }

  function findCardId(key) {
    if (!validKey(key)) return null;
    if (cards.has(key)) return key;
    const alias = key.replace(/^cabinet-/, "");
    return cards.has(alias) ? alias : null;
  }

  function renderCard(card, id, board, signedIn) {
    let view = boardViews.get(id);
    if (!view) {
      view = makeView(card, id);
      boardViews.set(id, view);
    }
    const champion = board.top.get(1);
    view.leaderText.textContent = "#1 " + rowName(champion) + " · " + number.format(champion.score);
    view.personalText.textContent = board.mine
      ? "You #" + board.mine.place + " of " + board.players + " · " + number.format(board.mine.score)
      : (signedIn ? "No score yet" : board.players + (board.players === 1 ? " ranked player" : " ranked players"));
    const rows = [...board.top.values()].sort((a, b) => a.place - b.place);
    if (board.mine?.place > 3) rows.push(board.mine);
    view.list.replaceChildren(...rows.map(row => {
      const item = node("li", row.mine ? "is-you" : undefined);
      item.append(node("span", "arcade-card-rank", "#" + row.place),
        node("span", "arcade-card-player", rowName(row) + (row.mine ? " (you)" : "")),
        node("strong", "arcade-card-points", number.format(row.score)));
      return item;
    }));
  }

  function revealLinkedBoard() {
    const key = currentKey();
    if (!validKey(key) || key === handledLink) return;
    const id = findCardId(key);
    const view = boardViews.get(id);
    if (!view) return;
    handledLink = key;
    view.panel.open = true;
    const card = cards.get(id);
    if (card.hidden) {
      // Restore the requested game if it belongs to a different collection
      // or an old saved filter would otherwise hide its shared link.
      document.getElementById("arcade-clear")?.click();
      if (card.hidden) shelf.querySelector('[data-collection-filter="all"]')?.click();
    }
    const epoch = ++linkEpoch;
    requestAnimationFrame(() => {
      if (epoch === linkEpoch && currentKey() === key && !card.hidden)
        card.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }

  function render(boards, signedIn) {
    const requested = currentKey();
    cardBoards.clear();
    for (const [key, board] of boards) {
      const id = findCardId(key);
      // The API ranks each key independently. Don't merge histories for the
      // plain ID and its cabinet alias. An explicit link wins; otherwise
      // prefer its hosted cabinet board when both keys exist.
      const chosen = cardBoards.get(id);
      if (id && (!chosen || key === requested || (chosen.key !== requested && key === "cabinet-" + id)))
        cardBoards.set(id, board);
    }
    for (const [id, view] of boardViews) {
      if (!cardBoards.has(id)) {
        view.panel.remove();
        boardViews.delete(id);
      }
    }
    for (const [id, board] of cardBoards) renderCard(cards.get(id), id, board, signedIn);

    // A linked legacy alias may open its own board, but must not change
    // the overall standings. Every title counts at most once.
    const overview = new Map();
    for (const [key, board] of boards) {
      const id = findCardId(key);
      if (id && (!overview.has(id) || key === "cabinet-" + id)) overview.set(id, board);
    }
    const entries = [...overview.values()];
    const records = entries.reduce((total, board) => total + board.players, 0);
    const crowns = new Map();
    for (const board of entries) {
      const row = board.top.get(1);
      if (!row.username) continue;
      const user = row.username.toLowerCase();
      const entry = crowns.get(user) || { name: rowName(row), wins: 0 };
      entry.wins++;
      crowns.set(user, entry);
    }
    const ordered = [...crowns.values()].sort((a,b) => b.wins - a.wins || a.name.localeCompare(b.name));
    const champion = ordered[0];
    const ties = champion ? ordered.filter(row => row.wins === champion.wins) : [];
    const title = ties.length > 1 ? ties.length + " tied with " + champion.wins : champion ? champion.name + " · " + champion.wins : "";
    const myWins = signedIn ? entries.filter(board => board.mine?.place === 1).length : 0;
    summary.textContent = champion
      ? "Most #1s: " + title + (myWins ? " · You: " + myWins : "")
      : records ? number.format(records) + " ranked scores" : "";
    summary.title = champion
      ? ordered.slice(0,3).map(row => row.name + ": " + row.wins + (row.wins === 1 ? " first place" : " first places")).join(" · ")
      : "";
    summary.hidden = false;
    status.textContent = entries.length ? "" : "No community scores yet.";
    root.classList.toggle("arcade-lb-loaded", entries.length > 0);
    revealLinkedBoard();
  }

  async function load() {
    if (loading) return;
    started = true;
    loading = true;
    refresh.disabled = true;
    root.setAttribute("aria-busy", "true");
    status.textContent = "";
    try {
      const response = await fetch("https://api.ash-fall.com/api/arcade/leaderboards", {
        credentials: "include", cache: "no-store", headers: { accept: "application/json" }
      });
      if (!response.ok) throw new Error("Score service unavailable.");
      const payload = await response.json();
      if (!Array.isArray(payload.entries)) throw new Error("Invalid leaderboard response.");
      const signedIn = payload.viewer_signed_in === true;
      render(buildBoards(payload.entries, signedIn), signedIn);
      lastLoaded = Date.now();
    } catch {
      status.textContent = "Standings unavailable right now.";
    } finally {
      loading = false;
      refresh.disabled = false;
      root.setAttribute("aria-busy", "false");
    }
  }
  const loadIfDue = () => {
    if (!document.hidden && (!started || (lastLoaded && Date.now() - lastLoaded > 120000))) void load();
  };
  refresh.addEventListener("click", load);
  root.addEventListener("focusin", loadIfDue);
  shelf.addEventListener("focusin", loadIfDue);
  window.addEventListener("hashchange", () => { if (deepLinked()) loadIfDue(); });
  window.addEventListener("popstate", () => {
    handledLink = null;
    if (deepLinked()) {
      revealLinkedBoard();
      loadIfDue();
    }
  });
  if ("IntersectionObserver" in window) {
    // Watch the overview and the beginning of the catalog. Visitors who jump
    // straight to Browse still get scores, without one request per card.
    const lead = shelf.querySelector(".cartridge-toolbar") || shelf;
    const intersections = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) intersections.set(entry.target, entry.isIntersecting);
      visible = [...intersections.values()].some(Boolean);
      if (visible) loadIfDue();
    });
    observer.observe(root);
    observer.observe(lead);
  } else {
    visible = true;
  }
  document.addEventListener("visibilitychange", () => {
    if (visible || deepLinked()) loadIfDue();
  });
  if (visible || deepLinked()) loadIfDue();
})();
