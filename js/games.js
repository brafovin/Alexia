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
  }
];
