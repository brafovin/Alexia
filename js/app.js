(() => {
  const STORAGE_KEY = "alexia.state.v1";
  const DAY_MS = 24 * 60 * 60 * 1000;

  const defaultState = () => ({
    createdAt: Date.now(),
    lastOpenDay: dayKey(Date.now()),
    streak: 0,
    xp: 0,
    coins: 25,
    gems: 0,
    tokens: 0,
    dailyGoalMinutes: 30,
    today: {
      day: dayKey(Date.now()),
      minutesLearned: 0,
      lessonsCompleted: 0,
      perfectAnswers: 0,
      tokensEarnedToday: 0
    },
    session: {
      running: false,
      startedAt: null,
      accumulatedMs: 0
    },
    trackProgress: {},
    unlockedGames: [],
    playedGames: {},
    character: { body: "peach", hat: "none", pet: "none", accessory: "none", outfit: "casual" },
    room: { owned: [], placed: [] }
  });

  function dayKey(ts) {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  }

  let state = load();
  rollOverDay();
  if (state.unlockedGames.length === 0) state.unlockedGames.push(GAMES[0].id);
  // Tung Tung games are always free and unlocked from the start.
  ["evil-tung", "fnatts", "evil-tung-nights"].forEach(id => {
    if (!state.unlockedGames.includes(id)) state.unlockedGames.push(id);
  });
  save();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, today: { ...defaultState().today, ...(parsed.today||{}) }, session: { ...defaultState().session, ...(parsed.session||{}) }, character: { ...defaultState().character, ...(parsed.character||{}) }, room: { ...defaultState().room, ...(parsed.room||{}) } };
    } catch (e) {
      return defaultState();
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function rollOverDay() {
    const today = dayKey(Date.now());
    if (state.today.day !== today) {
      const prev = new Date(state.today.day + "T12:00:00");
      const now = new Date(today + "T12:00:00");
      const diffDays = Math.round((now - prev) / DAY_MS);
      if (state.today.minutesLearned >= state.dailyGoalMinutes) {
        if (diffDays === 1) state.streak += 1;
        else state.streak = 1;
      } else if (diffDays > 0) {
        state.streak = 0;
      }
      state.today = { day: today, minutesLearned: 0, lessonsCompleted: 0, perfectAnswers: 0, tokensEarnedToday: 0 };
      if (state.session.running) {
        state.session.running = false;
        state.session.startedAt = null;
        state.session.accumulatedMs = 0;
      }
    }
  }

  // ---------- Rendering ----------
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  function renderStats() {
    $("#stat-streak").textContent = state.streak;
    $("#stat-xp").textContent = state.xp;
    $("#stat-coins").textContent = state.coins;
    $("#stat-gems").textContent = state.gems;
    $("#token-count") && ($("#token-count").textContent = state.tokens);
  }

  function renderGoal() {
    const target = state.dailyGoalMinutes;
    const current = Math.floor(currentMinutes());
    $("#goal-current").textContent = `${current}m`;
    $("#goal-target").textContent = `${target}m`;
    const pct = Math.min(100, Math.round((current / target) * 100));
    $("#goal-bar").style.width = pct + "%";
  }

  function currentMinutes() {
    let base = state.today.minutesLearned;
    if (state.session.running && state.session.startedAt) {
      const live = (Date.now() - state.session.startedAt + state.session.accumulatedMs) / 60000;
      base += live;
    }
    return base;
  }

  function renderAvatar() {
    const body = CHARACTER_OPTIONS.body.find(o => o.id === state.character.body)?.emoji || "\u{1F9D1}";
    const hat = CHARACTER_OPTIONS.hat.find(o => o.id === state.character.hat)?.emoji || "";
    const el = $("#avatar-preview");
    el.innerHTML = "";
    const base = document.createElement("div");
    base.textContent = body;
    el.appendChild(base);
    if (hat) {
      const h = document.createElement("div");
      h.style.position = "absolute";
      h.style.marginTop = "-60px";
      h.style.fontSize = "1.4rem";
      h.textContent = hat;
      el.appendChild(h);
    }
    el.style.position = "relative";
  }

  function renderTracks() {
    const list = $("#track-list");
    list.innerHTML = "";
    TRACKS.forEach(track => {
      const prog = state.trackProgress[track.id] || { index: 0, completed: 0 };
      const li = document.createElement("li");
      li.innerHTML = `
        <div>
          <div><strong>${track.emoji} ${track.name}</strong></div>
          <div class="meta">${CATEGORIES[track.category].label} &middot; ${prog.completed}/${track.lessons.length} lessons</div>
        </div>
        <button class="btn btn-ghost" data-track="${track.id}">Open</button>
      `;
      li.querySelector("button").addEventListener("click", () => {
        switchTab("learn");
        openTrack(track.id);
      });
      list.appendChild(li);
    });
  }

  function renderQuests() {
    const list = $("#quest-list");
    list.innerHTML = "";
    const quests = [
      { id: "goal", label: `Reach daily goal (${state.dailyGoalMinutes}m)`, done: state.today.minutesLearned >= state.dailyGoalMinutes },
      { id: "lessons3", label: "Complete 3 lessons", done: state.today.lessonsCompleted >= 3 },
      { id: "perfect", label: "Get 5 perfect answers", done: state.today.perfectAnswers >= 5 },
      { id: "play", label: "Play 1 reward game", done: (Object.values(state.playedGames).reduce((a,b)=>a+b,0)) > 0 && state.today.minutesLearned > 0 }
    ];
    quests.forEach(q => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${q.label}</span><span class="pill ${q.done ? 'done' : ''}">${q.done ? 'Done' : 'Todo'}</span>`;
      list.appendChild(li);
    });
  }

  function renderHomeGames() {
    const wrap = $("#home-games");
    wrap.innerHTML = "";
    GAMES.forEach(g => {
      const unlocked = state.unlockedGames.includes(g.id);
      const card = document.createElement("div");
      card.className = "game-card" + (unlocked ? "" : " locked");
      card.innerHTML = `<span class="emoji">${g.emoji}</span><div class="name">${g.name}</div><div class="desc">${unlocked ? g.desc : 'Learn more to unlock'}</div>`;
      if (unlocked) card.addEventListener("click", () => { switchTab("arcade"); launchGame(g.id); });
      wrap.appendChild(card);
    });
  }

  function renderTrackTabs() {
    const host = $("#track-tabs");
    host.innerHTML = "";
    Object.entries(CATEGORIES).forEach(([id, meta]) => {
      const header = document.createElement("div");
      header.className = "track-chip";
      header.style.pointerEvents = "none";
      header.style.opacity = "0.75";
      header.innerHTML = `<strong>${meta.emoji} ${meta.label}</strong>`;
      host.appendChild(header);
      TRACKS.filter(t => t.category === id).forEach(t => {
        const chip = document.createElement("div");
        chip.className = "track-chip";
        chip.dataset.track = t.id;
        chip.textContent = `${t.emoji} ${t.name}`;
        chip.addEventListener("click", () => openTrack(t.id));
        host.appendChild(chip);
      });
    });
  }

  let activeTrack = null;

  function openTrack(id) {
    activeTrack = id;
    $$(".track-chip").forEach(c => c.classList.toggle("active", c.dataset.track === id));
    renderLesson();
  }

  function renderLesson() {
    const area = $("#lesson-area");
    const track = TRACKS.find(t => t.id === activeTrack);
    if (!track) { area.innerHTML = '<p class="sub">Pick a track to start learning.</p>'; return; }
    const prog = state.trackProgress[track.id] || { index: 0, completed: 0 };
    if (prog.completed >= track.lessons.length) {
      area.innerHTML = `
        <h3>${track.emoji} ${track.name}</h3>
        <p>All lessons complete! Great work.</p>
        <p class="sub">Tip: revisit anytime for more XP.</p>
        <button class="btn btn-ghost" id="restart-track">Restart track</button>
      `;
      $("#restart-track").addEventListener("click", () => {
        state.trackProgress[track.id] = { index: 0, completed: 0 };
        save();
        renderAll();
      });
      return;
    }
    const lesson = track.lessons[prog.index];
    area.innerHTML = `
      <h3>${track.emoji} ${track.name}</h3>
      <div class="lesson-question">${lesson.q}</div>
      <div class="lesson-options"></div>
      <div class="lesson-footer">
        <span>Lesson ${prog.completed + 1} of ${track.lessons.length}</span>
        <span>Running session adds learning time <span class="kbd">Start</span> on Home</span>
      </div>
    `;
    const opts = $(".lesson-options", area);
    lesson.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "lesson-option";
      btn.textContent = opt;
      btn.addEventListener("click", () => answerLesson(track, i, btn));
      opts.appendChild(btn);
    });
  }

  function answerLesson(track, choice, btn) {
    const prog = state.trackProgress[track.id] || { index: 0, completed: 0 };
    const lesson = track.lessons[prog.index];
    const correct = choice === lesson.a;
    $$(".lesson-option").forEach((b,i) => {
      b.disabled = true;
      if (i === lesson.a) b.classList.add("correct");
      if (i === choice && !correct) b.classList.add("wrong");
    });
    if (correct) {
      state.xp += 10;
      state.coins += 3;
      state.today.perfectAnswers += 1;
      toast("+10 XP \u2728  +3 coins \u{1FA99}");
    } else {
      state.xp += 2;
      toast("Good try! +2 XP");
    }
    state.today.lessonsCompleted += 1;
    prog.index = (prog.index + 1) % track.lessons.length;
    prog.completed = Math.min(track.lessons.length, prog.completed + 1);
    state.trackProgress[track.id] = prog;

    maybeUnlockGames();
    maybeAwardToken();
    save();
    renderStats();
    renderQuests();
    renderTracks();
    setTimeout(() => renderLesson(), 800);
  }

  function maybeUnlockGames() {
    const totalLessons = Object.values(state.trackProgress).reduce((a,p)=>a+p.completed,0);
    // Per-game-id unlock thresholds so ordering in GAMES can change freely.
    const thresholds = {
      "memory-match": 0,
      "reaction": 3,
      "math-sprint": 7,
      "typer": 12,
      "snake": 18,
      "whack": 24,
      "simon": 30,
      "scramble": 36,
      "evil-tung": 0,
      "fnatts": 0,
      "evil-tung-nights": 0
    };
    GAMES.forEach(g => {
      const need = thresholds[g.id] ?? 40;
      if (totalLessons >= need && !state.unlockedGames.includes(g.id)) {
        state.unlockedGames.push(g.id);
        toast(`New game unlocked: ${g.name} ${g.emoji}`);
      }
    });
  }

  function maybeAwardToken() {
    const earned = Math.floor(state.today.minutesLearned / 15);
    const due = earned - state.today.tokensEarnedToday;
    if (due > 0) {
      state.tokens += due;
      state.today.tokensEarnedToday = earned;
      toast(`+${due} play token${due>1?'s':''} \u{1F3AE}`);
    }
  }

  const FREE_GAMES = new Set(["evil-tung", "fnatts", "evil-tung-nights"]);

  function renderArcade() {
    const wrap = $("#arcade-games");
    wrap.innerHTML = "";
    GAMES.forEach(g => {
      const unlocked = state.unlockedGames.includes(g.id);
      const isFree = FREE_GAMES.has(g.id);
      const card = document.createElement("div");
      card.className = "game-card" + (unlocked ? "" : " locked") + (isFree ? " free" : "");
      const plays = state.playedGames[g.id] || 0;
      const freeTag = isFree ? '<span class="free-badge">FREE</span>' : '';
      card.innerHTML = `${freeTag}<span class="emoji">${g.emoji}</span><div class="name">${g.name}</div><div class="desc">${g.desc}</div><div class="desc">Played ${plays}x</div>`;
      if (unlocked) card.addEventListener("click", () => launchGame(g.id));
      wrap.appendChild(card);
    });
  }

  function launchGame(id) {
    const g = GAMES.find(x => x.id === id);
    if (!g) return;
    const isFree = FREE_GAMES.has(g.id);
    if (!isFree) {
      if (state.tokens <= 0) {
        showModal("Need a play token", `
          <p>You have ${state.tokens} tokens. Earn 1 token per 15 minutes of learning, or buy one for 20 coins.</p>
        `, () => {
          if (state.coins >= 20) {
            state.coins -= 20;
            state.tokens += 1;
            save();
            renderStats();
            launchGame(id);
          } else {
            toast("Not enough coins — go learn more!");
          }
        }, "Buy (20 \u{1FA99})");
        return;
      }
      state.tokens -= 1;
    }
    save();
    renderStats();

    const stage = $("#game-stage");
    stage.classList.remove("hidden");
    stage.innerHTML = "";
    g.start(stage, (result) => {
      state.playedGames[g.id] = (state.playedGames[g.id] || 0) + 1;
      state.coins += result.coins || 0;
      state.gems += result.gems || 0;
      state.xp += 5;
      save();
      renderStats();
      renderQuests();
      const close = document.createElement("div");
      close.style.marginTop = "1rem";
      close.innerHTML = `
        <p><strong>${result.msg || 'Nice!'}</strong></p>
        <p class="sub">Reward: +${result.coins||0} \u{1FA99}  +${result.gems||0} \u{1F48E}  +5 XP</p>
        <button class="btn btn-primary" id="play-again">Play again</button>
        <button class="btn btn-ghost" id="close-game">Close</button>
      `;
      stage.appendChild(close);
      $("#play-again").addEventListener("click", () => launchGame(g.id));
      $("#close-game").addEventListener("click", () => { stage.classList.add("hidden"); });
    });
  }

  function renderRoom() {
    const preview = $("#room-preview");
    preview.innerHTML = '<div class="room-floor"></div>';
    state.room.placed.forEach(itemId => {
      const def = ROOM_ITEMS.find(i => i.id === itemId);
      if (!def) return;
      const el = document.createElement("div");
      el.className = "room-item";
      el.style.left = def.x + "%";
      el.style.bottom = def.y + "%";
      el.textContent = def.emoji;
      preview.appendChild(el);
    });

    const shop = $("#room-shop");
    shop.innerHTML = "";
    ROOM_ITEMS.forEach(item => {
      const owned = state.room.owned.includes(item.id);
      const placed = state.room.placed.includes(item.id);
      const card = document.createElement("div");
      card.className = "shop-item" + (owned ? " owned" : "");
      card.innerHTML = `
        <div class="emoji">${item.emoji}</div>
        <div class="name">${item.name}</div>
        <div class="price">${owned ? (placed ? 'Placed' : 'Owned') : item.price + ' \u{1FA99}'}</div>
      `;
      const btn = document.createElement("button");
      btn.className = "btn " + (owned && !placed ? "btn-good" : owned && placed ? "btn-ghost" : "btn-primary");
      btn.textContent = owned ? (placed ? "Remove" : "Place") : "Buy";
      btn.addEventListener("click", () => {
        if (!owned) {
          if (state.coins < item.price) { toast("Not enough coins."); return; }
          state.coins -= item.price;
          state.room.owned.push(item.id);
          toast(`Bought ${item.name}!`);
        } else if (placed) {
          state.room.placed = state.room.placed.filter(x => x !== item.id);
        } else {
          state.room.placed.push(item.id);
        }
        save();
        renderAll();
      });
      card.appendChild(btn);
      shop.appendChild(card);
    });
  }

  function renderCharacter() {
    const preview = $("#character-preview");
    preview.innerHTML = "";
    const outfit = CHARACTER_OPTIONS.outfit.find(o => o.id === state.character.outfit);
    if (outfit) {
      preview.style.background = `linear-gradient(180deg, ${outfit.color}22, ${outfit.color}55)`;
      preview.style.borderColor = outfit.color;
    }
    const build = (key, offsetY, size) => {
      const cfg = CHARACTER_OPTIONS[key].find(o => o.id === state.character[key]);
      if (!cfg || !cfg.emoji) return;
      const el = document.createElement("div");
      el.className = "layer";
      el.textContent = cfg.emoji;
      if (offsetY) el.style.top = offsetY;
      if (size) el.style.fontSize = size;
      preview.appendChild(el);
    };
    build("body", "40px", "6rem");
    build("hat", "0px", "3rem");
    build("accessory", "90px", "2rem");
    build("pet", "190px", "3rem");

    const controls = $("#character-controls");
    controls.innerHTML = "";

    // Preset archetypes row
    const presetWrap = document.createElement("div");
    presetWrap.className = "char-row preset-row";
    presetWrap.innerHTML = `<div class="label">Preset</div>`;
    CHARACTER_PRESETS.forEach(p => {
      const chip = document.createElement("div");
      const isActive = Object.keys(p.config).every(k => state.character[k] === p.config[k]);
      chip.className = "chip preset-chip" + (isActive ? " active" : "");
      chip.innerHTML = `<span class="preset-emoji">${p.emoji}</span><span class="preset-name">${p.name}</span>`;
      chip.title = p.name;
      chip.addEventListener("click", () => {
        state.character = { ...state.character, ...p.config };
        save();
        renderCharacter();
        renderAvatar();
        toast(`Applied ${p.name}`);
      });
      presetWrap.appendChild(chip);
    });
    controls.appendChild(presetWrap);

    Object.entries(CHARACTER_OPTIONS).forEach(([key, opts]) => {
      const row = document.createElement("div");
      row.className = "char-row";
      row.innerHTML = `<div class="label">${key[0].toUpperCase()+key.slice(1)}</div>`;
      opts.forEach(o => {
        const chip = document.createElement("div");
        chip.className = "chip" + (state.character[key] === o.id ? " active" : "");
        if (key === "outfit") {
          chip.innerHTML = `<span class="swatch" style="background:${o.color}"></span><span class="swatch-name">${o.name}</span>`;
        } else {
          chip.textContent = o.emoji || "\u2205";
        }
        chip.title = o.name || o.id;
        chip.addEventListener("click", () => {
          state.character[key] = o.id;
          save();
          renderCharacter();
          renderAvatar();
        });
        row.appendChild(chip);
      });
      controls.appendChild(row);
    });
  }

  function renderAll() {
    rollOverDay();
    renderStats();
    renderGoal();
    renderAvatar();
    renderTracks();
    renderQuests();
    renderHomeGames();
    renderTrackTabs();
    if (activeTrack) renderLesson();
    renderArcade();
    renderRoom();
    renderCharacter();
    refreshSessionUI();
  }

  // ---------- Session controls ----------
  let tickInterval = null;

  function startSession() {
    if (state.session.running) return;
    state.session.running = true;
    state.session.startedAt = Date.now();
    save();
    refreshSessionUI();
    tickInterval = setInterval(() => {
      renderGoal();
      maybeAwardTokenLive();
    }, 5000);
  }

  function stopSession() {
    if (!state.session.running) return;
    const elapsed = Date.now() - state.session.startedAt;
    state.today.minutesLearned += elapsed / 60000;
    state.session.running = false;
    state.session.startedAt = null;
    state.session.accumulatedMs = 0;
    maybeAwardToken();
    save();
    if (tickInterval) clearInterval(tickInterval);
    tickInterval = null;
    renderAll();
    toast("Session saved!");
  }

  function maybeAwardTokenLive() {
    const live = state.today.minutesLearned + (state.session.running ? (Date.now() - state.session.startedAt)/60000 : 0);
    const earned = Math.floor(live / 15);
    const due = earned - state.today.tokensEarnedToday;
    if (due > 0) {
      state.tokens += due;
      state.today.tokensEarnedToday = earned;
      renderStats();
      toast(`+${due} play token${due>1?'s':''} \u{1F3AE}`);
      save();
    }
  }

  function refreshSessionUI() {
    $("#start-session").disabled = state.session.running;
    $("#stop-session").disabled = !state.session.running;
    $("#session-status").textContent = state.session.running ? "Learning in progress..." : "Idle";
    $("#session-status").classList.toggle("active", state.session.running);
  }

  // ---------- Tab switching ----------
  function switchTab(name) {
    $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
    $$(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${name}`));
  }

  // ---------- Modal / toast ----------
  function showModal(title, bodyHtml, onOk, okLabel = "OK") {
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = bodyHtml;
    $("#modal-ok").textContent = okLabel;
    $("#modal").classList.remove("hidden");
    const okBtn = $("#modal-ok");
    const clone = okBtn.cloneNode(true);
    okBtn.replaceWith(clone);
    clone.addEventListener("click", () => {
      $("#modal").classList.add("hidden");
      onOk && onOk();
    });
  }
  $("#modal-cancel").addEventListener("click", () => $("#modal").classList.add("hidden"));

  let toastTimer = null;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  // ---------- Wire up ----------
  $$(".tab").forEach(t => t.addEventListener("click", () => switchTab(t.dataset.tab)));
  $("#start-session").addEventListener("click", startSession);
  $("#stop-session").addEventListener("click", stopSession);
  $("#edit-goal").addEventListener("click", () => {
    const options = GOAL_PRESETS.map(m => `<button class="btn btn-ghost goal-preset" data-m="${m}">${m} min</button>`).join(" ");
    showModal("Set daily goal",
      `<p class="sub">Pick a preset or enter custom minutes.</p>
       <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-bottom:0.75rem;">${options}</div>
       <input id="goal-input" type="number" min="5" max="480" value="${state.dailyGoalMinutes}" />`,
      () => {
        const v = parseInt($("#goal-input").value, 10);
        if (!Number.isFinite(v) || v < 5) { toast("Minimum 5 minutes."); return; }
        state.dailyGoalMinutes = Math.min(480, v);
        save();
        renderAll();
      }, "Save");
    $$(".goal-preset").forEach(b => b.addEventListener("click", () => {
      $("#goal-input").value = b.dataset.m;
    }));
  });

  $("#buy-token").addEventListener("click", () => {
    if (state.coins < 20) { toast("Not enough coins."); return; }
    state.coins -= 20;
    state.tokens += 1;
    save();
    renderStats();
    toast("+1 token \u{1F3AE}");
  });

  // Greet
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  $("#greeting").textContent = `${greet}!`;

  renderAll();

  // resume timer ticking if session was running when closed
  if (state.session.running) {
    // treat it as fresh start time from now; old startedAt may still be fine
    tickInterval = setInterval(() => {
      renderGoal();
      maybeAwardTokenLive();
    }, 5000);
    refreshSessionUI();
  }
})();
