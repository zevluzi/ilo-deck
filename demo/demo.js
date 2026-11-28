// Wires the on-page Stream Deck to the Wakalito engine.
import { createEngine } from "./wakalito.js";

// Stream Deck XL is 8 columns x 4 rows. Each used key: [row, col, action, label].
// Actions match what the real profile sends (see toki pona.streamDeckProfile).
const LAYOUT = [
  [0, 5, "backspace", "Backspace"],
  [0, 6, "enter", "Enter"],
  ...["1", "2", "3", "4", "5", "6"].map((k, i) => [1, i + 1, k, `Stroke ${k}`]),
  ...["q", "w", "e", "r", "t", "y"].map((k, i) => [2, i + 1, k, `Stroke ${k.toUpperCase()}`]),
  [3, 0, "link", "Open the Wakalito guide on Sona Pona"],
  ...["a", "s", "d", "f", "g"].map((k, i) => [3, i + 1, k, `Stroke ${k.toUpperCase()}`]),
  [3, 6, "space", "Space: turn strokes into a glyph"],
];
const GUIDE = "https://sona.pona.la/wiki/Wakalito";

// mi olin e toki pona — "I love toki pona"
const EXAMPLE = ["w", "e", "space", "4", "5", "5", "4", "5", "5", "space", "r", "r", "space", "e", "f", "t", "space"];

const engine = createEngine();
const demo = document.getElementById("demo");
const deck = document.getElementById("deck");
const screenText = document.getElementById("screen-text");
const screenPending = document.getElementById("screen-pending");
const status = document.getElementById("status");
const playBtn = document.getElementById("play");
const clearBtn = document.getElementById("clear");
const keysByAction = new Map();

for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 8; c++) {
    const spec = LAYOUT.find(([row, col]) => row === r && col === c);
    const key = document.createElement("button");
    key.type = "button";
    key.className = "key";
    if (spec) {
      const [, , action, label] = spec;
      const img = document.createElement("img");
      img.src = `images/keys/key-${r}-${c}.png`;
      img.alt = "";
      key.appendChild(img);
      key.setAttribute("aria-label", label);
      key.title = label;
      key.addEventListener("click", () => {
        stopExample();
        press(action);
      });
      keysByAction.set(action, key);
    } else {
      key.disabled = true;
      key.setAttribute("aria-hidden", "true");
      key.tabIndex = -1;
    }
    deck.appendChild(key);
  }
}

function flash(action) {
  const key = keysByAction.get(action);
  if (!key) return;
  key.classList.add("down");
  setTimeout(() => key.classList.remove("down"), 140);
}

function render(message) {
  const { text, pending } = engine.view();
  screenText.textContent = text;
  screenPending.textContent = pending === null ? "" : `〚${pending}〛`;
  if (message !== undefined) status.textContent = message;
  const screen = screenText.parentElement;
  screen.scrollTop = screen.scrollHeight;
}

function press(action) {
  flash(action);
  if (action === "link") {
    window.open(GUIDE, "_blank", "noopener");
    return;
  }
  const result = engine.press(action);
  if (!result.ok) {
    demo.classList.remove("nope");
    void demo.offsetWidth; // restart the shake animation
    demo.classList.add("nope");
    render("No glyph for those strokes. Try Backspace.");
    return;
  }
  render(result.word ? result.word : "");
}

// Physical keyboard: same keys the Stream Deck sends, while the demo has focus.
const KEYBOARD = { " ": "space", Enter: "enter", Backspace: "backspace" };
demo.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const action = KEYBOARD[e.key] ?? e.key.toLowerCase();
  if (!keysByAction.has(action) || action === "link") return;
  // Let Space/Enter activate the toolbar buttons normally.
  if ((action === "space" || action === "enter") && e.target.closest(".demo-actions")) return;
  e.preventDefault();
  stopExample();
  press(action);
});

let timer = null;
function stopExample() {
  if (timer) clearTimeout(timer);
  timer = null;
  playBtn.textContent = "Play example";
}

playBtn.addEventListener("click", () => {
  if (timer) return stopExample();
  engine.clear();
  render("");
  playBtn.textContent = "Stop";
  let i = 0;
  const step = () => {
    if (i >= EXAMPLE.length) {
      stopExample();
      render("mi olin e toki pona — I love toki pona");
      return;
    }
    press(EXAMPLE[i++]);
    timer = setTimeout(step, 380);
  };
  step();
});

clearBtn.addEventListener("click", () => {
  stopExample();
  engine.clear();
  render("");
});

render("");
