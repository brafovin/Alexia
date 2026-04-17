// Reward mini-games. Each exports: id, name, emoji, desc, start(stageEl, onEnd)
// onEnd(result) receives { score, gems, coins } to grant rewards.

window.GAMES = [
  {
    id: "memory-match",
    name: "Memory Match",
    emoji: "\u{1F9E9}",
    desc: "Match pairs in the fewest moves.",
    start(stage, onEnd) {
      const symbols = ["\u{1F34E}","\u{1F347}","\u{1F353}","\u{1F34C}","\u{1F349}","\u{1F352}","\u{1F350}","\u{1F95D}"];
      const deck = [...symbols, ...symbols]
        .map(s => ({ s, k: Math.random() }))
        .sort((a,b) => a.k - b.k)
        .map(o => o.s);

      let flipped = [], matched = 0, moves = 0, locked = false;
      const board = document.createElement("div");
      board.className = "memory-board";
      stage.innerHTML = "<h3>Memory Match</h3><p class=\"sub\">Find all pairs.</p>";
      stage.appendChild(board);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);
      const update = () => { info.textContent = `Moves: ${moves}  Matched: ${matched}/${symbols.length}`; };
      update();

      deck.forEach((sym, i) => {
        const cell = document.createElement("div");
        cell.className = "memory-cell";
        cell.dataset.sym = sym;
        cell.dataset.idx = i;
        cell.addEventListener("click", () => {
          if (locked) return;
          if (cell.classList.contains("flipped") || cell.classList.contains("matched")) return;
          cell.classList.add("flipped");
          cell.textContent = sym;
          flipped.push(cell);
          if (flipped.length === 2) {
            moves++;
            update();
            const [a,b] = flipped;
            if (a.dataset.sym === b.dataset.sym) {
              a.classList.add("matched"); b.classList.add("matched");
              flipped = [];
              matched++;
              update();
              if (matched === symbols.length) {
                const gems = Math.max(1, 10 - Math.max(0, moves - symbols.length));
                const coins = 15;
                setTimeout(() => onEnd({ score: moves, gems, coins, msg: `Done in ${moves} moves!` }), 400);
              }
            } else {
              locked = true;
              setTimeout(() => {
                a.classList.remove("flipped"); b.classList.remove("flipped");
                a.textContent = ""; b.textContent = "";
                flipped = [];
                locked = false;
              }, 700);
            }
          }
        });
        board.appendChild(cell);
      });
    }
  },
  {
    id: "reaction",
    name: "Reaction Time",
    emoji: "\u{26A1}",
    desc: "Tap when the screen turns green.",
    start(stage, onEnd) {
      stage.innerHTML = "<h3>Reaction Time</h3><p class=\"sub\">Click when it turns green. Don't click early!</p>";
      const s = document.createElement("div");
      s.className = "reaction-stage ready";
      s.textContent = "Click to start";
      stage.appendChild(s);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      let state = "idle", timer = null, startAt = 0, best = Infinity, rounds = 0, total = 0;

      const nextRound = () => {
        state = "waiting";
        s.className = "reaction-stage ready";
        s.textContent = "Wait for green...";
        const wait = 900 + Math.random() * 2200;
        timer = setTimeout(() => {
          state = "go";
          s.className = "reaction-stage go";
          s.textContent = "CLICK!";
          startAt = performance.now();
        }, wait);
      };

      s.addEventListener("click", () => {
        if (state === "idle") { nextRound(); return; }
        if (state === "waiting") {
          clearTimeout(timer);
          s.className = "reaction-stage fail";
          s.textContent = "Too early! Click to retry.";
          state = "idle";
          return;
        }
        if (state === "go") {
          const dt = Math.round(performance.now() - startAt);
          rounds++;
          total += dt;
          if (dt < best) best = dt;
          info.textContent = `Last: ${dt}ms  Best: ${best}ms  Rounds: ${rounds}/3`;
          if (rounds >= 3) {
            const avg = Math.round(total / rounds);
            const gems = avg < 250 ? 12 : avg < 400 ? 8 : 4;
            setTimeout(() => onEnd({ score: avg, gems, coins: 10, msg: `Average: ${avg}ms` }), 300);
            state = "done";
            return;
          }
          state = "idle";
          setTimeout(nextRound, 600);
        }
      });
    }
  },
  {
    id: "math-sprint",
    name: "Math Sprint",
    emoji: "\u{2795}",
    desc: "Solve as many as you can in 30s.",
    start(stage, onEnd) {
      stage.innerHTML = "<h3>Math Sprint</h3><p class=\"sub\">Solve, press Enter, repeat. 30 seconds.</p>";
      const q = document.createElement("div");
      q.className = "lesson-question";
      stage.appendChild(q);
      const row = document.createElement("div");
      row.className = "math-input";
      const inp = document.createElement("input");
      inp.type = "number";
      const info = document.createElement("div");
      info.className = "score-line";
      row.appendChild(inp);
      stage.appendChild(row);
      stage.appendChild(info);

      let a, b, op, ans, score = 0, time = 30, done = false;

      const pick = () => {
        op = ["+","-","\u00D7"][Math.floor(Math.random()*3)];
        if (op === "+") { a = rand(10,99); b = rand(10,99); ans = a+b; }
        else if (op === "-") { a = rand(30,99); b = rand(1,a); ans = a-b; }
        else { a = rand(2,12); b = rand(2,12); ans = a*b; }
        q.textContent = `${a} ${op} ${b} = ?`;
        inp.value = ""; inp.focus();
      };

      function rand(lo,hi){ return Math.floor(Math.random()*(hi-lo+1))+lo; }

      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !done) {
          if (parseInt(inp.value, 10) === ans) score++;
          pick();
        }
      });

      const tick = setInterval(() => {
        time--;
        info.textContent = `Time: ${time}s  Solved: ${score}`;
        if (time <= 0) {
          clearInterval(tick);
          done = true;
          inp.disabled = true;
          const gems = Math.min(20, Math.floor(score / 2));
          const coins = score * 2;
          setTimeout(() => onEnd({ score, gems, coins, msg: `Solved ${score} in 30s` }), 200);
        }
      }, 1000);

      pick();
      info.textContent = `Time: 30s  Solved: 0`;
    }
  },
  {
    id: "typer",
    name: "Word Typer",
    emoji: "\u{2328}\u{FE0F}",
    desc: "Type the sentence as fast as you can.",
    start(stage, onEnd) {
      const sentences = [
        "the quick brown fox jumps over the lazy dog",
        "learning a little every day goes a long way",
        "code is read more often than it is written",
        "practice patience and persistence pay off"
      ];
      const target = sentences[Math.floor(Math.random()*sentences.length)];
      stage.innerHTML = "<h3>Word Typer</h3><p class=\"sub\">Type the sentence exactly.</p>";
      const t = document.createElement("div");
      t.className = "typer-target";
      stage.appendChild(t);
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "typer-input";
      inp.autocomplete = "off";
      stage.appendChild(inp);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      const render = (typed) => {
        let html = "";
        for (let i = 0; i < target.length; i++) {
          const ch = target[i];
          if (i < typed.length) {
            if (typed[i] === ch) html += `<span class="ok">${escapeHtml(ch)}</span>`;
            else html += `<span class="err">${escapeHtml(ch)}</span>`;
          } else {
            html += escapeHtml(ch);
          }
        }
        t.innerHTML = html;
      };

      function escapeHtml(s){ return s.replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])); }

      let startAt = null, done = false;
      render("");
      inp.focus();
      inp.addEventListener("input", () => {
        if (!startAt) startAt = performance.now();
        render(inp.value);
        if (inp.value === target && !done) {
          done = true;
          const dt = (performance.now() - startAt) / 1000;
          const words = target.split(" ").length;
          const wpm = Math.round((words / dt) * 60);
          info.textContent = `Time: ${dt.toFixed(1)}s  WPM: ${wpm}`;
          const gems = Math.min(20, Math.max(3, Math.floor(wpm / 5)));
          setTimeout(() => onEnd({ score: wpm, gems, coins: 12, msg: `${wpm} WPM!` }), 300);
        }
      });
      info.textContent = "Start typing to begin...";
    }
  },
  {
    id: "snake",
    name: "Snake",
    emoji: "\u{1F40D}",
    desc: "Eat apples. Don't bite yourself.",
    start(stage, onEnd) {
      stage.innerHTML = '<h3>Snake</h3><p class="sub">Arrow keys or WASD. Tap buttons on mobile.</p>';
      const wrap = document.createElement("div");
      wrap.className = "snake-wrap";
      const canvas = document.createElement("canvas");
      canvas.width = 320; canvas.height = 320;
      canvas.className = "snake-canvas";
      wrap.appendChild(canvas);
      stage.appendChild(wrap);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      const pad = document.createElement("div");
      pad.className = "dpad";
      pad.innerHTML = `
        <button data-dir="up">\u2B06\u{FE0F}</button>
        <div class="dpad-row">
          <button data-dir="left">\u2B05\u{FE0F}</button>
          <button data-dir="down">\u2B07\u{FE0F}</button>
          <button data-dir="right">\u27A1\u{FE0F}</button>
        </div>`;
      stage.appendChild(pad);

      const ctx = canvas.getContext("2d");
      const N = 16, cell = canvas.width / N;
      let snake = [{x:8,y:8},{x:7,y:8},{x:6,y:8}];
      let dir = {x:1,y:0}, nextDir = dir;
      let apple = spawn();
      let score = 0, alive = true;

      function spawn() {
        while (true) {
          const p = { x: Math.floor(Math.random()*N), y: Math.floor(Math.random()*N) };
          if (!snake.some(s => s.x===p.x && s.y===p.y)) return p;
        }
      }

      function setDir(d) {
        const map = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
        const n = map[d]; if (!n) return;
        if (n.x === -dir.x && n.y === -dir.y) return;
        nextDir = n;
      }

      const onKey = (e) => {
        const k = e.key;
        if (k === "ArrowUp" || k === "w") setDir("up");
        else if (k === "ArrowDown" || k === "s") setDir("down");
        else if (k === "ArrowLeft" || k === "a") setDir("left");
        else if (k === "ArrowRight" || k === "d") setDir("right");
      };
      window.addEventListener("keydown", onKey);
      pad.addEventListener("click", (e) => {
        const t = e.target.closest("button"); if (t) setDir(t.dataset.dir);
      });

      const draw = () => {
        ctx.fillStyle = "#10142a";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle = "#f87171";
        ctx.fillRect(apple.x*cell+2, apple.y*cell+2, cell-4, cell-4);
        snake.forEach((s, i) => {
          ctx.fillStyle = i === 0 ? "#22d3ee" : "#7c5cff";
          ctx.fillRect(s.x*cell+1, s.y*cell+1, cell-2, cell-2);
        });
      };

      const tick = setInterval(() => {
        if (!alive) return;
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (head.x<0||head.y<0||head.x>=N||head.y>=N || snake.some(s => s.x===head.x && s.y===head.y)) {
          alive = false;
          clearInterval(tick);
          window.removeEventListener("keydown", onKey);
          const gems = Math.min(25, Math.floor(score/2));
          const coins = score * 2;
          setTimeout(() => onEnd({ score, gems, coins, msg: `Length ${snake.length}, score ${score}` }), 400);
          return;
        }
        snake.unshift(head);
        if (head.x === apple.x && head.y === apple.y) {
          score += 5;
          apple = spawn();
        } else {
          snake.pop();
        }
        info.textContent = `Score: ${score}  Length: ${snake.length}`;
        draw();
      }, 120);

      info.textContent = "Score: 0  Length: 3";
      draw();
    }
  },
  {
    id: "whack",
    name: "Whack-a-Mole",
    emoji: "\u{1F42D}",
    desc: "Tap moles, dodge bombs. 20 seconds.",
    start(stage, onEnd) {
      stage.innerHTML = '<h3>Whack-a-Mole</h3><p class="sub">Tap moles (+1), avoid bombs (-2).</p>';
      const board = document.createElement("div");
      board.className = "whack-grid";
      for (let i = 0; i < 9; i++) {
        const hole = document.createElement("div");
        hole.className = "whack-hole";
        board.appendChild(hole);
      }
      stage.appendChild(board);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      let score = 0, time = 20, done = false;
      const holes = [...board.children];

      const showOne = () => {
        if (done) return;
        const idx = Math.floor(Math.random() * holes.length);
        const hole = holes[idx];
        if (hole.firstChild) return;
        const isBomb = Math.random() < 0.2;
        const el = document.createElement("button");
        el.className = "whack-item" + (isBomb ? " bomb" : "");
        el.textContent = isBomb ? "\u{1F4A3}" : "\u{1F42D}";
        el.addEventListener("click", () => {
          if (done) return;
          if (isBomb) score -= 2;
          else score += 1;
          el.remove();
          info.textContent = `Score: ${score}  Time: ${time}s`;
        });
        hole.appendChild(el);
        setTimeout(() => { if (el.parentElement) el.remove(); }, 850);
      };

      const spawner = setInterval(showOne, 420);
      const timer = setInterval(() => {
        time--;
        info.textContent = `Score: ${score}  Time: ${time}s`;
        if (time <= 0) {
          done = true;
          clearInterval(spawner); clearInterval(timer);
          holes.forEach(h => h.innerHTML = "");
          const gems = Math.max(0, Math.min(20, Math.floor(score / 2)));
          const coins = Math.max(0, score * 2);
          setTimeout(() => onEnd({ score, gems, coins, msg: `Whacked ${score}` }), 200);
        }
      }, 1000);

      info.textContent = `Score: 0  Time: ${time}s`;
    }
  },
  {
    id: "simon",
    name: "Simon Says",
    emoji: "\u{1F3B9}",
    desc: "Repeat the color pattern.",
    start(stage, onEnd) {
      stage.innerHTML = '<h3>Simon Says</h3><p class="sub">Watch, then repeat.</p>';
      const board = document.createElement("div");
      board.className = "simon-board";
      const colors = ["red","green","blue","yellow"];
      colors.forEach(c => {
        const b = document.createElement("button");
        b.className = `simon-pad simon-${c}`;
        b.dataset.color = c;
        board.appendChild(b);
      });
      stage.appendChild(board);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      let seq = [], pos = 0, accepting = false, round = 0, done = false;

      const flash = (color) => new Promise(resolve => {
        const pad = board.querySelector(`[data-color="${color}"]`);
        pad.classList.add("lit");
        setTimeout(() => { pad.classList.remove("lit"); setTimeout(resolve, 150); }, 350);
      });

      const play = async () => {
        accepting = false;
        round++;
        seq.push(colors[Math.floor(Math.random()*4)]);
        info.textContent = `Round ${round} — watch`;
        for (const c of seq) await flash(c);
        pos = 0;
        accepting = true;
        info.textContent = `Round ${round} — your turn`;
      };

      board.addEventListener("click", (e) => {
        if (!accepting || done) return;
        const pad = e.target.closest(".simon-pad"); if (!pad) return;
        const color = pad.dataset.color;
        pad.classList.add("lit"); setTimeout(() => pad.classList.remove("lit"), 160);
        if (color === seq[pos]) {
          pos++;
          if (pos === seq.length) {
            if (round >= 8) {
              done = true;
              const gems = round * 2;
              setTimeout(() => onEnd({ score: round, gems, coins: round * 3, msg: `You reached round ${round}!` }), 400);
              return;
            }
            setTimeout(play, 550);
          }
        } else {
          done = true;
          info.textContent = `Game over — round ${round}`;
          const gems = Math.max(1, round);
          setTimeout(() => onEnd({ score: round, gems, coins: round * 2, msg: `Round ${round}` }), 400);
        }
      });

      info.textContent = "Starting...";
      setTimeout(play, 600);
    }
  },
  {
    id: "scramble",
    name: "Word Scramble",
    emoji: "\u{1F524}",
    desc: "Unscramble the word before time runs out.",
    start(stage, onEnd) {
      const words = [
        "learning","python","javascript","memory","streak","lesson","arcade","coding",
        "science","language","planet","history","practice","tokyo","paris","galaxy",
        "network","variable","keyboard","character"
      ];
      stage.innerHTML = '<h3>Word Scramble</h3><p class="sub">Unscramble as many as you can in 45s.</p>';
      const q = document.createElement("div");
      q.className = "lesson-question";
      stage.appendChild(q);
      const hint = document.createElement("div");
      hint.className = "sub";
      stage.appendChild(hint);
      const row = document.createElement("div");
      row.className = "math-input";
      const inp = document.createElement("input");
      inp.type = "text";
      inp.autocomplete = "off";
      const skip = document.createElement("button");
      skip.className = "btn btn-ghost";
      skip.textContent = "Skip";
      row.appendChild(inp); row.appendChild(skip);
      stage.appendChild(row);
      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      let word = "", time = 45, score = 0, done = false;

      const scramble = (w) => {
        const arr = w.split("");
        for (let i = arr.length-1; i>0; i--) {
          const j = Math.floor(Math.random()*(i+1));
          [arr[i],arr[j]] = [arr[j],arr[i]];
        }
        const s = arr.join("");
        return s === w ? scramble(w) : s;
      };

      const next = () => {
        word = words[Math.floor(Math.random()*words.length)];
        q.textContent = scramble(word).toUpperCase();
        hint.textContent = `Hint: ${word.length} letters`;
        inp.value = ""; inp.focus();
      };

      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !done) {
          if (inp.value.trim().toLowerCase() === word) {
            score++;
            next();
          } else {
            inp.classList.add("shake");
            setTimeout(() => inp.classList.remove("shake"), 300);
          }
        }
      });
      skip.addEventListener("click", () => { if (!done) next(); });

      const tick = setInterval(() => {
        time--;
        info.textContent = `Time: ${time}s  Solved: ${score}`;
        if (time <= 0) {
          done = true; clearInterval(tick); inp.disabled = true;
          const gems = Math.min(25, score * 2);
          const coins = score * 4;
          setTimeout(() => onEnd({ score, gems, coins, msg: `Solved ${score} words` }), 200);
        }
      }, 1000);

      next();
      info.textContent = `Time: 45s  Solved: 0`;
    }
  },
  {
    id: "evil-tung",
    name: "Evil Tung Tung Sahur",
    emoji: "\u{1FAB5}",
    desc: "Flee the wooden menace. Grab coins to survive.",
    start(stage, onEnd) {
      stage.innerHTML = '<h3>Evil Tung Tung Sahur</h3><p class="sub">Arrows/WASD or dpad. Survive 45 seconds. Collect coins.</p>';

      const arena = document.createElement("div");
      arena.className = "tung-arena";
      stage.appendChild(arena);

      const chant = document.createElement("div");
      chant.className = "tung-chant";
      chant.textContent = "TUNG TUNG TUNG SAHUR!";
      arena.appendChild(chant);

      const player = document.createElement("div");
      player.className = "tung-entity tung-player";
      player.textContent = "\u{1F3C3}";
      arena.appendChild(player);

      const enemy = document.createElement("div");
      enemy.className = "tung-entity tung-enemy";
      enemy.textContent = "\u{1FAB5}";
      arena.appendChild(enemy);

      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      const pad = document.createElement("div");
      pad.className = "dpad";
      pad.innerHTML = `
        <button data-dir="up">\u2B06\u{FE0F}</button>
        <div class="dpad-row">
          <button data-dir="left">\u2B05\u{FE0F}</button>
          <button data-dir="down">\u2B07\u{FE0F}</button>
          <button data-dir="right">\u27A1\u{FE0F}</button>
        </div>`;
      stage.appendChild(pad);

      const W = 360, H = 360, S = 36;
      let px = 40, py = 160;
      let ex = W - S - 20, ey = H - S - 20;
      const keys = { up:false, down:false, left:false, right:false };
      const coins = [];
      let score = 0, time = 45, done = false, speedMult = 1;

      const keyDown = (e) => {
        const k = e.key.toLowerCase();
        if (k === "arrowup" || k === "w") { keys.up = true; e.preventDefault(); }
        else if (k === "arrowdown" || k === "s") { keys.down = true; e.preventDefault(); }
        else if (k === "arrowleft" || k === "a") { keys.left = true; e.preventDefault(); }
        else if (k === "arrowright" || k === "d") { keys.right = true; e.preventDefault(); }
      };
      const keyUp = (e) => {
        const k = e.key.toLowerCase();
        if (k === "arrowup" || k === "w") keys.up = false;
        else if (k === "arrowdown" || k === "s") keys.down = false;
        else if (k === "arrowleft" || k === "a") keys.left = false;
        else if (k === "arrowright" || k === "d") keys.right = false;
      };
      window.addEventListener("keydown", keyDown);
      window.addEventListener("keyup", keyUp);
      pad.querySelectorAll("button").forEach(btn => {
        const dir = btn.dataset.dir;
        const set = v => () => { keys[dir] = v; };
        btn.addEventListener("mousedown", set(true));
        btn.addEventListener("mouseup", set(false));
        btn.addEventListener("mouseleave", set(false));
        btn.addEventListener("touchstart", e => { e.preventDefault(); keys[dir] = true; });
        btn.addEventListener("touchend",   e => { e.preventDefault(); keys[dir] = false; });
      });

      const spawnCoin = () => {
        const c = document.createElement("div");
        c.className = "tung-entity tung-coin";
        c.textContent = "\u{1FA99}";
        c.x = 20 + Math.random() * (W - S - 40);
        c.y = 20 + Math.random() * (H - S - 40);
        c.style.left = c.x + "px";
        c.style.top = c.y + "px";
        arena.appendChild(c);
        coins.push(c);
      };
      for (let i = 0; i < 3; i++) spawnCoin();
      const coinSpawn = setInterval(() => { if (!done && coins.length < 5) spawnCoin(); }, 1800);

      const tick = setInterval(() => {
        if (done) return;
        let dx = 0, dy = 0;
        if (keys.up) dy -= 1;
        if (keys.down) dy += 1;
        if (keys.left) dx -= 1;
        if (keys.right) dx += 1;
        if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
        px = Math.max(0, Math.min(W - S, px + dx * 3.5));
        py = Math.max(0, Math.min(H - S, py + dy * 3.5));
        player.style.left = px + "px";
        player.style.top = py + "px";

        const rdx = px - ex, rdy = py - ey;
        const dist = Math.hypot(rdx, rdy) || 1;
        const esp = 1.4 * speedMult;
        ex += (rdx / dist) * esp;
        ey += (rdy / dist) * esp;
        enemy.style.left = ex + "px";
        enemy.style.top = ey + "px";

        if (Math.hypot(px - ex, py - ey) < S * 0.7) {
          done = true;
          cleanup();
          arena.classList.add("caught");
          const gems = Math.min(25, score + Math.floor((45 - time) / 3));
          setTimeout(() => onEnd({ score, gems, coins: score * 3, msg: `Caught! Score: ${score}` }), 700);
          return;
        }
        for (let i = coins.length - 1; i >= 0; i--) {
          const c = coins[i];
          if (Math.hypot(px + S/2 - (c.x + S/2), py + S/2 - (c.y + S/2)) < S * 0.8) {
            c.remove();
            coins.splice(i, 1);
            score++;
          }
        }
        info.textContent = `Time: ${time}s  Coins: ${score}  Speed: x${speedMult.toFixed(1)}`;
      }, 30);

      const timer = setInterval(() => {
        time--;
        speedMult = Math.min(2.6, speedMult + 0.07);
        if (time <= 0 && !done) {
          done = true;
          cleanup();
          const gems = 25 + Math.min(25, score);
          setTimeout(() => onEnd({ score, gems, coins: 40 + score * 3, msg: `Escaped! Coins: ${score}` }), 300);
        }
      }, 1000);

      function cleanup() {
        clearInterval(tick); clearInterval(timer); clearInterval(coinSpawn);
        window.removeEventListener("keydown", keyDown);
        window.removeEventListener("keyup", keyUp);
      }

      info.textContent = `Time: 45s  Coins: 0  Speed: x1.0`;
    }
  },
  {
    id: "evil-tung-nights",
    name: "Evil Tung Tung Sahur",
    emoji: "\u{1F319}",
    desc: "Five Nights at Tung Tung Tung Sahur. Survive til 6 AM.",
    start(stage, onEnd) {
      stage.innerHTML = '';

      // ---------- Layout ----------
      const wrap = document.createElement("div");
      wrap.className = "etn-wrap";
      stage.appendChild(wrap);

      const header = document.createElement("div");
      header.className = "etn-header";
      header.innerHTML = `
        <div class="etn-title">EVIL TUNG TUNG SAHUR <span class="etn-sub">(Five Nights at Tung Tung Tung Sahur)</span></div>
        <div class="etn-stats">
          <span id="etn-clock">12:00 AM</span>
          <span id="etn-night">Night 1</span>
          <span id="etn-power">\u{1F50B} 100%</span>
        </div>
      `;
      wrap.appendChild(header);

      const office = document.createElement("div");
      office.className = "etn-office";
      office.innerHTML = `
        <div class="etn-scan"></div>
        <div class="etn-hall left">
          <div class="etn-peek" data-lane="L"></div>
          <div class="etn-door" data-lane="L"></div>
          <div class="etn-light-glow" data-lane="L"></div>
        </div>
        <div class="etn-hall right">
          <div class="etn-peek" data-lane="R"></div>
          <div class="etn-door" data-lane="R"></div>
          <div class="etn-light-glow" data-lane="R"></div>
        </div>
        <div class="etn-vent">
          <div class="etn-vent-bars"></div>
          <div class="etn-peek" data-lane="V"></div>
        </div>
        <div class="etn-room">
          <div class="etn-poster">"TUNG TUNG TUNG SAHUR"</div>
          <div class="etn-desk">
            <div class="etn-monitor">\u{1F4BB}</div>
            <div class="etn-mug">\u2615</div>
            <div class="etn-fan">\u{1F300}</div>
          </div>
          <div class="etn-guard">\u{1F9D1}</div>
        </div>
      `;
      wrap.appendChild(office);

      const cams = document.createElement("div");
      cams.className = "etn-cams hidden";
      cams.innerHTML = `
        <div class="etn-cam-header">
          <span>\u{1F4F9} CAM FEED</span>
          <span class="etn-cam-tabs"></span>
          <span class="etn-cam-rec">\u{25CF} REC</span>
        </div>
        <div class="etn-cam-view">
          <div class="etn-cam-static"></div>
          <div class="etn-cam-scene"></div>
          <div class="etn-cam-label"></div>
        </div>
        <div class="etn-cam-map"></div>
      `;
      wrap.appendChild(cams);

      const controls = document.createElement("div");
      controls.className = "etn-controls";
      controls.innerHTML = `
        <button class="etn-btn etn-door-btn" data-lane="L">\u{1F6AA} LEFT DOOR</button>
        <button class="etn-btn etn-light-btn" data-lane="L">\u{1F4A1} L LIGHT</button>
        <button class="etn-btn etn-cam-btn">\u{1F4F9} CAMERAS</button>
        <button class="etn-btn etn-light-btn" data-lane="R">\u{1F4A1} R LIGHT</button>
        <button class="etn-btn etn-door-btn" data-lane="R">RIGHT DOOR \u{1F6AA}</button>
        <button class="etn-btn etn-vent-btn">\u{1F4A8} VENT SEAL</button>
      `;
      wrap.appendChild(controls);

      const info = document.createElement("div");
      info.className = "score-line etn-info";
      wrap.appendChild(info);

      // ---------- State ----------
      const ZONES = ["L-far", "L-mid", "R-far", "R-mid", "VENT"];
      const LANE_ZONES = { L: ["L-far", "L-mid"], R: ["R-far", "R-mid"], V: ["VENT"] };
      const enemies = [
        { id: "tung",    name: "Tung Tung",    emoji: "\u{1FAB5}", lane: "L", zone: "L-far", atDoor: false, aggr: 1.0 },
        { id: "evil",    name: "Evil Tung",    emoji: "\u{1F608}", lane: "R", zone: "R-far", atDoor: false, aggr: 1.2 },
        { id: "crawler", name: "Crawler Tung", emoji: "\u{1F47A}", lane: "V", zone: "VENT",  atDoor: false, aggr: 0.8 }
      ];
      const state = {
        night: 1,
        maxNights: 5,
        time: 0,            // 0..TOTAL
        doorL: false, doorR: false, vent: false,
        lightL: false, lightR: false,
        camOpen: false, camZone: "L-far",
        power: 100,
        done: false,
        jumpscareEnemy: null,
        chantTimer: 0
      };
      const TOTAL = 90; // 90s = 12AM -> 6AM

      // ---------- Audio ----------
      let audioCtx = null;
      const ensureAudio = () => {
        if (audioCtx) return;
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) { audioCtx = null; }
      };
      const beep = (freq, dur, type = "square", vol = 0.08) => {
        if (!audioCtx) return;
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.value = vol;
        o.connect(g); g.connect(audioCtx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
        o.stop(audioCtx.currentTime + dur + 0.02);
      };
      const chant = () => {
        if (!audioCtx || state.done) return;
        const tempo = 0.12;
        [0,1,2].forEach(i => setTimeout(() => beep(110, 0.12, "square", 0.05), i * tempo * 1000));
        setTimeout(() => beep(82, 0.28, "sawtooth", 0.04), 3 * tempo * 1000);
      };
      const jumpscareSound = () => {
        if (!audioCtx) return;
        for (let i = 0; i < 6; i++) {
          setTimeout(() => beep(200 + Math.random()*600, 0.1, "sawtooth", 0.12), i * 60);
        }
        setTimeout(() => beep(60, 0.5, "sawtooth", 0.15), 400);
      };

      // ---------- Rendering ----------
      const refreshOffice = () => {
        office.querySelectorAll(".etn-door").forEach(d => {
          const lane = d.dataset.lane;
          const closed = lane === "L" ? state.doorL : state.doorR;
          d.classList.toggle("closed", closed);
          const threat = enemies.some(e => e.lane === lane && e.atDoor);
          d.classList.toggle("threat", threat && !closed);
        });
        office.querySelectorAll(".etn-peek").forEach(p => {
          const lane = p.dataset.lane;
          const lit = (lane === "L" && state.lightL) || (lane === "R" && state.lightR) || lane === "V";
          const e = enemies.find(en => en.lane === lane && en.atDoor);
          if (lit && e) {
            p.textContent = e.emoji;
            p.classList.add("visible");
          } else {
            p.textContent = "";
            p.classList.remove("visible");
          }
        });
        office.querySelectorAll(".etn-light-glow").forEach(g => {
          const lane = g.dataset.lane;
          const on = (lane === "L" && state.lightL) || (lane === "R" && state.lightR);
          g.classList.toggle("on", on);
        });
        const vent = office.querySelector(".etn-vent");
        vent.classList.toggle("sealed", state.vent);
        vent.classList.toggle("threat", !state.vent && enemies.some(e => e.lane === "V" && e.atDoor));

        const hours = Math.floor(state.time / TOTAL * 6);
        const hh = hours === 0 ? 12 : hours;
        document.getElementById("etn-clock").textContent = `${hh}:00 AM`;
        document.getElementById("etn-night").textContent = `Night ${state.night}`;
        const p = Math.max(0, state.power);
        const pel = document.getElementById("etn-power");
        pel.textContent = `\u{1F50B} ${Math.floor(p)}%`;
        pel.className = p < 20 ? "etn-low" : p < 50 ? "etn-mid" : "";

        controls.querySelector('[data-lane="L"].etn-door-btn').classList.toggle("active", state.doorL);
        controls.querySelector('[data-lane="R"].etn-door-btn').classList.toggle("active", state.doorR);
        controls.querySelector('[data-lane="L"].etn-light-btn').classList.toggle("active", state.lightL);
        controls.querySelector('[data-lane="R"].etn-light-btn').classList.toggle("active", state.lightR);
        controls.querySelector(".etn-vent-btn").classList.toggle("active", state.vent);
      };

      const refreshCams = () => {
        // Tabs
        const tabs = cams.querySelector(".etn-cam-tabs");
        tabs.innerHTML = "";
        ZONES.forEach(z => {
          const b = document.createElement("button");
          b.className = "etn-cam-tab" + (state.camZone === z ? " active" : "");
          b.textContent = z;
          b.addEventListener("click", () => {
            state.camZone = z;
            beep(880, 0.05, "square", 0.03);
            refreshCams();
          });
          tabs.appendChild(b);
        });
        // Scene
        const scene = cams.querySelector(".etn-cam-scene");
        const label = cams.querySelector(".etn-cam-label");
        const here = enemies.filter(e => e.zone === state.camZone && !e.atDoor);
        const zoneName = ({
          "L-far": "HALL L — FAR", "L-mid": "HALL L — NEAR DOOR",
          "R-far": "HALL R — FAR", "R-mid": "HALL R — NEAR DOOR",
          "VENT":  "VENT SYSTEM"
        })[state.camZone];
        label.textContent = `${zoneName}  ${new Date().toLocaleTimeString()}`;
        scene.innerHTML = "";
        // Background for zone
        scene.dataset.zone = state.camZone;
        here.forEach((e, i) => {
          const ent = document.createElement("div");
          ent.className = "etn-cam-ent";
          ent.textContent = e.emoji;
          ent.style.left = (20 + i * 70 + Math.random() * 40) + "px";
          ent.style.top  = (30 + Math.random() * 80) + "px";
          scene.appendChild(ent);
        });
        if (!here.length) {
          const empty = document.createElement("div");
          empty.className = "etn-cam-empty";
          empty.textContent = "— clear —";
          scene.appendChild(empty);
        }
        // Map
        const map = cams.querySelector(".etn-cam-map");
        map.innerHTML = "";
        ZONES.forEach(z => {
          const dot = document.createElement("span");
          dot.className = "etn-cam-dot" + (z === state.camZone ? " active" : "");
          if (enemies.some(e => e.zone === z && !e.atDoor)) dot.classList.add("alert");
          dot.textContent = z;
          map.appendChild(dot);
        });
      };

      const setCam = (open) => {
        state.camOpen = open;
        cams.classList.toggle("hidden", !open);
        office.classList.toggle("hidden", open);
        controls.querySelector(".etn-cam-btn").classList.toggle("active", open);
        if (open) { ensureAudio(); beep(1200, 0.06, "square", 0.04); refreshCams(); }
        else { beep(260, 0.08, "square", 0.04); refreshOffice(); }
      };

      // ---------- Controls ----------
      controls.querySelector('[data-lane="L"].etn-door-btn').addEventListener("click", () => {
        if (state.done || state.power <= 0) return;
        state.doorL = !state.doorL;
        ensureAudio(); beep(state.doorL ? 180 : 330, 0.1, "square", 0.06);
        refreshOffice();
      });
      controls.querySelector('[data-lane="R"].etn-door-btn').addEventListener("click", () => {
        if (state.done || state.power <= 0) return;
        state.doorR = !state.doorR;
        ensureAudio(); beep(state.doorR ? 180 : 330, 0.1, "square", 0.06);
        refreshOffice();
      });
      controls.querySelector('[data-lane="L"].etn-light-btn').addEventListener("click", () => {
        if (state.done || state.power <= 0) return;
        state.lightL = !state.lightL;
        ensureAudio(); beep(state.lightL ? 900 : 400, 0.05, "square", 0.04);
        refreshOffice();
      });
      controls.querySelector('[data-lane="R"].etn-light-btn').addEventListener("click", () => {
        if (state.done || state.power <= 0) return;
        state.lightR = !state.lightR;
        ensureAudio(); beep(state.lightR ? 900 : 400, 0.05, "square", 0.04);
        refreshOffice();
      });
      controls.querySelector(".etn-cam-btn").addEventListener("click", () => {
        if (state.done) return;
        setCam(!state.camOpen);
      });
      controls.querySelector(".etn-vent-btn").addEventListener("click", () => {
        if (state.done || state.power <= 0) return;
        state.vent = !state.vent;
        ensureAudio(); beep(state.vent ? 150 : 260, 0.12, "square", 0.05);
        refreshOffice();
      });

      // ---------- AI ----------
      const advanceEnemy = (e) => {
        // chance to move based on aggression and night
        const nightMult = 1 + (state.night - 1) * 0.25;
        const timeMult = 1 + (state.time / TOTAL) * 0.6;
        const moveChance = 0.22 * e.aggr * nightMult * timeMult;
        if (Math.random() > moveChance) return;

        if (e.atDoor) {
          const blocked =
            (e.lane === "L" && state.doorL) ||
            (e.lane === "R" && state.doorR) ||
            (e.lane === "V" && state.vent);
          if (blocked) {
            // retreat
            e.atDoor = false;
            e.zone = e.lane === "V" ? "VENT" : (e.lane === "L" ? "L-far" : "R-far");
            return;
          }
          // break in -> jumpscare
          state.done = true;
          state.jumpscareEnemy = e;
          return;
        }
        // advance through zones
        const path = LANE_ZONES[e.lane];
        const idx = path.indexOf(e.zone);
        if (idx === -1) { e.zone = path[0]; return; }
        if (idx === path.length - 1) {
          // last zone -> go to door
          e.atDoor = true;
        } else {
          // 80% advance, 20% retreat
          if (Math.random() < 0.8) e.zone = path[idx + 1];
          else e.zone = path[Math.max(0, idx - 1)];
        }
      };

      // ---------- Loops ----------
      const aiTimer = setInterval(() => {
        if (state.done) return;
        enemies.forEach(advanceEnemy);
        const anyClose = enemies.some(e => e.atDoor);
        if (anyClose && Math.random() < 0.6) { ensureAudio(); chant(); }
        if (state.camOpen) refreshCams(); else refreshOffice();
        if (state.jumpscareEnemy) triggerJumpscare(state.jumpscareEnemy);
      }, 1400);

      const drainTimer = setInterval(() => {
        if (state.done) return;
        state.time += 0.25;
        let drain = 0.1;
        if (state.doorL) drain += 0.35;
        if (state.doorR) drain += 0.35;
        if (state.vent)  drain += 0.25;
        if (state.lightL) drain += 0.15;
        if (state.lightR) drain += 0.15;
        if (state.camOpen) drain += 0.25;
        state.power -= drain;
        if (state.power <= 0) {
          state.power = 0;
          state.doorL = false; state.doorR = false;
          state.lightL = false; state.lightR = false;
          state.vent = false;
          controls.querySelectorAll(".etn-btn").forEach(b => {
            if (!b.classList.contains("etn-cam-btn")) b.disabled = true;
          });
          office.classList.add("blackout");
        }
        if (state.time >= TOTAL) {
          // Survived
          state.done = true;
          const surviveGems = 40 + state.night * 5;
          const surviveCoins = 80 + state.night * 10;
          cleanup();
          winScreen(surviveGems, surviveCoins);
        }
        if (state.camOpen) refreshCams(); else refreshOffice();
      }, 300);

      // Ambient flicker + chant reminder
      const ambientTimer = setInterval(() => {
        if (state.done) return;
        if (Math.random() < 0.25) {
          office.classList.add("flicker");
          setTimeout(() => office.classList.remove("flicker"), 120);
        }
        state.chantTimer++;
        if (state.chantTimer % 5 === 0) { ensureAudio(); chant(); }
      }, 1000);

      // ---------- End states ----------
      function triggerJumpscare(e) {
        if (!state.done) state.done = true;
        cleanup();
        ensureAudio();
        jumpscareSound();
        const js = document.createElement("div");
        js.className = "etn-jumpscare";
        js.innerHTML = `
          <div class="etn-js-face">${e.emoji}</div>
          <div class="etn-js-text">TUNG TUNG TUNG SAHUR!</div>
          <div class="etn-js-sub">${e.name} got you at ${clockText()}</div>
        `;
        stage.appendChild(js);
        document.body.classList.add("etn-shake");
        setTimeout(() => document.body.classList.remove("etn-shake"), 800);
        const hoursSurvived = Math.floor(state.time / TOTAL * 6);
        setTimeout(() => {
          const gems = Math.max(3, hoursSurvived * 4);
          onEnd({
            score: hoursSurvived,
            gems,
            coins: hoursSurvived * 8,
            msg: `${e.name} caught you at ${clockText()}`
          });
        }, 1800);
      }

      function clockText() {
        const h = Math.floor(state.time / TOTAL * 6);
        return (h === 0 ? 12 : h) + ":00 AM";
      }

      function winScreen(gems, coinsEarned) {
        const win = document.createElement("div");
        win.className = "etn-win";
        win.innerHTML = `
          <div class="etn-win-sun">\u{1F305}</div>
          <div class="etn-win-title">6:00 AM</div>
          <div class="etn-win-sub">You survived Night ${state.night}.</div>
        `;
        stage.appendChild(win);
        ensureAudio();
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.2, "triangle", 0.08), i * 180));
        setTimeout(() => onEnd({
          score: state.night,
          gems,
          coins: coinsEarned,
          msg: `Night ${state.night} complete! \u{1F305}`
        }), 2200);
      }

      function cleanup() {
        clearInterval(aiTimer);
        clearInterval(drainTimer);
        clearInterval(ambientTimer);
      }

      // ---------- Kick off ----------
      refreshOffice();
      info.textContent = "Good luck. Watch the doors. Check the vent.";
    }
  },
  {
    id: "fnatts",
    name: "Five Nights at Tung Tung Sahur",
    emoji: "\u{1F319}",
    desc: "Survive till 6 AM. Doors, cameras, power.",
    start(stage, onEnd) {
      stage.innerHTML = '<h3>Five Nights at Tung Tung Sahur</h3><p class="sub">Close doors when they\'re at your office. Check cameras. Save power. Last \u00E9til 6 AM.</p>';

      const office = document.createElement("div");
      office.className = "fnatts-office";
      office.innerHTML = `
        <div class="fnatts-door left" id="door-left"><div class="door-panel">\u{1F6AA}</div><div class="enemy-at-door">\u{1FAB5}</div></div>
        <div class="fnatts-desk">\u{1F5A5}\u{FE0F}</div>
        <div class="fnatts-chair">\u{1F9D1}</div>
        <div class="fnatts-door right" id="door-right"><div class="door-panel">\u{1F6AA}</div><div class="enemy-at-door">\u{1FAB5}</div></div>
        <div class="fnatts-clock" id="fn-clock">12:00 AM</div>
        <div class="fnatts-power" id="fn-power">Power 100%</div>
      `;
      stage.appendChild(office);

      const cams = document.createElement("div");
      cams.className = "fnatts-cams hidden";
      cams.innerHTML = `
        <h4>CAMERA FEED</h4>
        <div class="cam-grid">
          <div class="cam" data-zone="farL">Hallway L &mdash; far</div>
          <div class="cam" data-zone="midL">Hallway L &mdash; mid</div>
          <div class="cam" data-zone="farR">Hallway R &mdash; far</div>
          <div class="cam" data-zone="midR">Hallway R &mdash; mid</div>
        </div>
        <p class="sub">Red glow = Tung Tung is there.</p>
      `;
      stage.appendChild(cams);

      const controls = document.createElement("div");
      controls.className = "fnatts-controls";
      controls.innerHTML = `
        <button class="btn btn-ghost" id="toggle-left">\u{1F6AA} Left door</button>
        <button class="btn btn-ghost" id="toggle-right">Right door \u{1F6AA}</button>
        <button class="btn btn-primary" id="toggle-cam">\u{1F4F9} Cameras</button>
      `;
      stage.appendChild(controls);

      const info = document.createElement("div");
      info.className = "score-line";
      stage.appendChild(info);

      // Game state
      // Each enemy: { lane: "L"|"R", pos: 3 (far), 2, 1 (at door), 0 (in office) }
      const enemies = [
        { id: 1, lane: "L", pos: 3, nextAt: 4000 },
        { id: 2, lane: "R", pos: 3, nextAt: 5200 }
      ];
      let doorLeft = false, doorRight = false;
      let camOpen = false;
      let power = 100;
      let time = 0; // seconds of night, 0..60 = 6 hours
      let done = false;
      const NIGHT_LEN = 60;

      const renderOffice = () => {
        office.querySelector("#door-left").classList.toggle("closed", doorLeft);
        office.querySelector("#door-right").classList.toggle("closed", doorRight);
        // show enemy at door if pos === 1
        const leftAtDoor = enemies.some(e => e.lane === "L" && e.pos === 1);
        const rightAtDoor = enemies.some(e => e.lane === "R" && e.pos === 1);
        office.querySelector("#door-left").classList.toggle("threat", leftAtDoor && !doorLeft);
        office.querySelector("#door-right").classList.toggle("threat", rightAtDoor && !doorRight);

        const hours = Math.floor(time / 10);
        const hh = hours === 0 ? 12 : hours;
        office.querySelector("#fn-clock").textContent = `${hh}:00 AM`;
        office.querySelector("#fn-power").textContent = `Power ${Math.max(0, Math.floor(power))}%`;
      };

      const renderCams = () => {
        cams.querySelectorAll(".cam").forEach(c => {
          const zone = c.dataset.zone;
          const lane = zone.endsWith("L") ? "L" : "R";
          const posNeeded = zone.startsWith("far") ? 3 : 2;
          const present = enemies.some(e => e.lane === lane && e.pos === posNeeded);
          c.classList.toggle("present", present);
          c.innerHTML = `${c.dataset.zone.startsWith("far") ? "Hallway" : "Hallway"} ${lane} &mdash; ${posNeeded === 3 ? "far" : "mid"} ${present ? "\u{1FAB5}" : ""}`;
        });
      };

      const setCam = (open) => {
        camOpen = open;
        cams.classList.toggle("hidden", !open);
        office.classList.toggle("hidden", open);
        controls.querySelector("#toggle-cam").textContent = open ? "\u{1F441}\u{FE0F} Close cam" : "\u{1F4F9} Cameras";
      };

      controls.querySelector("#toggle-left").addEventListener("click", () => {
        if (done || power <= 0) return;
        doorLeft = !doorLeft;
        renderOffice();
      });
      controls.querySelector("#toggle-right").addEventListener("click", () => {
        if (done || power <= 0) return;
        doorRight = !doorRight;
        renderOffice();
      });
      controls.querySelector("#toggle-cam").addEventListener("click", () => {
        if (done) return;
        setCam(!camOpen);
      });

      renderOffice();

      const step = setInterval(() => {
        if (done) return;
        time += 0.25;
        // Power drain
        let drain = 0.08;
        if (doorLeft) drain += 0.35;
        if (doorRight) drain += 0.35;
        if (camOpen) drain += 0.20;
        power -= drain;
        if (power <= 0) {
          power = 0;
          doorLeft = false; doorRight = false;
          controls.querySelector("#toggle-left").disabled = true;
          controls.querySelector("#toggle-right").disabled = true;
        }

        // Enemy AI
        enemies.forEach(en => {
          en.nextAt -= 250;
          if (en.nextAt <= 0) {
            en.nextAt = 2600 + Math.random() * 2800 - time * 15;
            if (en.nextAt < 1200) en.nextAt = 1200;
            // Decide: advance or retreat. At pos 1 and door closed: retreat to 2.
            if (en.pos === 1) {
              const doorClosed = en.lane === "L" ? doorLeft : doorRight;
              if (doorClosed) en.pos = 2;
              else en.pos = 0;
            } else if (en.pos > 0) {
              if (Math.random() < 0.7) en.pos = Math.max(1, en.pos - 1);
              else en.pos = Math.min(3, en.pos + 1);
            }
          }
          if (en.pos === 0) {
            // Jumpscare!
            done = true;
            jumpscare(en.lane);
          }
        });

        if (camOpen) renderCams();
        renderOffice();

        if (time >= NIGHT_LEN && !done) {
          done = true;
          clearInterval(step);
          const gems = 35;
          setTimeout(() => onEnd({ score: Math.floor(power), gems, coins: 60, msg: `6 AM! You survived the night.` }), 300);
        }
        info.textContent = `Power ${Math.max(0, Math.floor(power))}%  Night ${Math.floor(time/NIGHT_LEN*100)}%`;
      }, 250);

      function jumpscare(lane) {
        clearInterval(step);
        const js = document.createElement("div");
        js.className = "fnatts-jumpscare";
        js.innerHTML = `<div class="js-face">\u{1FAB5}</div><div class="js-text">TUNG TUNG TUNG SAHUR!</div>`;
        stage.appendChild(js);
        setTimeout(() => {
          const hoursSurvived = Math.floor(time / 10);
          const gems = Math.max(2, hoursSurvived * 3);
          onEnd({ score: hoursSurvived, gems, coins: hoursSurvived * 5, msg: `Got you at ${hoursSurvived}:00 AM (${lane} door)` });
        }, 1200);
      }

      info.textContent = `Power 100%  Night 0%`;
    }
  }
];
