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
  }
];
