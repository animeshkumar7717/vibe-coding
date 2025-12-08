// -------------------------------
// Compliments & Jokes Logic
// -------------------------------

// Compliment list (no emojis inside the text as requested)
const compliments = [
  "You’re doing better than you think you are.",
  "Your perspective is refreshing and genuinely valuable.",
  "You have a quiet strength that inspires people around you.",
  "The way you keep trying, even when it’s tough, is admirable.",
  "You bring warmth and calm to the spaces you’re in.",
  "Your ideas have so much potential—don’t underestimate them.",
  "Someone out there is grateful that you exist.",
  "You learn and adapt in ways you probably don’t even notice.",
  "Your kindness has a bigger impact than you realize.",
  "You’ve overcome so much already—be proud of that.",
  "You make the world a little softer just by being in it."
];

// 50 family-friendly jokes: setup + punchline
const jokes = [
  {
    setup: "Why did the scarecrow win an award?",
    punchline: "Because he was outstanding in his field!"
  },
  {
    setup: "Why don’t eggs tell jokes?",
    punchline: "They’d crack each other up."
  },
  {
    setup: "What do you call cheese that isn’t yours?",
    punchline: "Nacho cheese!"
  },
  {
    setup: "Why did the math book look sad?",
    punchline: "It had too many problems."
  },
  {
    setup: "Why can’t a nose be 12 inches long?",
    punchline: "Because then it would be a foot."
  },
  {
    setup: "What do you call fake spaghetti?",
    punchline: "An impasta!"
  },
  {
    setup: "Why did the kid bring a ladder to school?",
    punchline: "Because they wanted to go to high school."
  },
  {
    setup: "What do you call a bear with no teeth?",
    punchline: "A gummy bear!"
  },
  {
    setup: "Why was the computer cold?",
    punchline: "It left its Windows open."
  },
  {
    setup: "What do you call a sleeping bull?",
    punchline: "A bulldozer."
  },
  {
    setup: "Why did the cookie go to the hospital?",
    punchline: "Because it felt crummy."
  },
  {
    setup: "How does a penguin build its house?",
    punchline: "Igloos it together."
  },
  {
    setup: "Why did the golfer bring two pairs of pants?",
    punchline: "In case he got a hole in one."
  },
  {
    setup: "What kind of tree fits in your hand?",
    punchline: "A palm tree."
  },
  {
    setup: "Why did the tomato blush?",
    punchline: "Because it saw the salad dressing."
  },
  {
    setup: "What do you call a dinosaur with an extensive vocabulary?",
    punchline: "A thesaurus."
  },
  {
    setup: "Why was the broom late?",
    punchline: "It swept in."
  },
  {
    setup: "What musical instrument is in the bathroom?",
    punchline: "A tuba toothpaste."
  },
  {
    setup: "Why don’t skeletons fight each other?",
    punchline: "They don’t have the guts."
  },
  {
    setup: "What did one ocean say to the other ocean?",
    punchline: "Nothing, they just waved."
  },
  {
    setup: "Why did the bicycle fall over?",
    punchline: "It was two-tired."
  },
  {
    setup: "What do you call a fish wearing a bowtie?",
    punchline: "So-fish-ticated."
  },
  {
    setup: "Why did the student eat their homework?",
    punchline: "The teacher said it was a piece of cake."
  },
  {
    setup: "What do you call an alligator in a vest?",
    punchline: "An investigator."
  },
  {
    setup: "Why do bees have sticky hair?",
    punchline: "Because they use honeycombs."
  },
  {
    setup: "What do you call a snowman with a six-pack?",
    punchline: "An abdominal snowman."
  },
  {
    setup: "Why can’t Elsa hold a balloon?",
    punchline: "Because she’ll let it go."
  },
  {
    setup: "Why did the orange stop?",
    punchline: "It ran out of juice."
  },
  {
    setup: "What do you call a dog magician?",
    punchline: "A labracadabrador."
  },
  {
    setup: "Why are elevator jokes so good?",
    punchline: "They work on many levels."
  },
  {
    setup: "Why did the music teacher need a ladder?",
    punchline: "To reach the high notes."
  },
  {
    setup: "What do you call a cow with no legs?",
    punchline: "Ground beef."
  },
  {
    setup: "Why did the picture go to jail?",
    punchline: "Because it was framed."
  },
  {
    setup: "What do you call a pile of cats?",
    punchline: "A meowtain."
  },
  {
    setup: "Why don’t oysters share their pearls?",
    punchline: "Because they’re shellfish."
  },
  {
    setup: "What do you call a boomerang that won’t come back?",
    punchline: "A stick."
  },
  {
    setup: "Why did the man run around his bed?",
    punchline: "He was trying to catch up on his sleep."
  },
  {
    setup: "Why did the banana go to the doctor?",
    punchline: "It wasn’t peeling well."
  },
  {
    setup: "How do you organize a space party?",
    punchline: "You planet."
  },
  {
    setup: "What did the left eye say to the right eye?",
    punchline: "Between us, something smells."
  },
  {
    setup: "Why did the kid sit on the clock?",
    punchline: "They wanted to be on time."
  },
  {
    setup: "What kind of key opens a banana?",
    punchline: "A monkey."
  },
  {
    setup: "Why did the teddy bear say no to dessert?",
    punchline: "Because it was stuffed."
  },
  {
    setup: "What do you call a train carrying bubble gum?",
    punchline: "A chew-chew train."
  },
  {
    setup: "Why did the rooster go to the playground?",
    punchline: "To get to the other slide."
  },
  {
    setup: "What do you call a sleeping dinosaur?",
    punchline: "A dino-snore."
  },
  {
    setup: "Why did the gym close down?",
    punchline: "It just didn’t work out."
  },
  {
    setup: "Why are ghosts bad liars?",
    punchline: "Because you can see right through them."
  },
  {
    setup: "How do you make a tissue dance?",
    punchline: "You put a little boogie in it."
  },
  {
    setup: "What do you call a pencil with two erasers?",
    punchline: "Pointless."
  }
];

// Corner colors and symbols (mix of emojis and Font Awesome icons)
const cornerColors = [
  "#ff6b6b",
  "#ffd166",
  "#4ecdc4",
  "#6c5ce7",
  "#ff9f1c",
  "#2ec4b6",
  "#f72585",
  "#48bfe3"
];

const cornerSymbols = [
  { type: "emoji", value: "⭐" },
  { type: "emoji", value: "🌟" },
  { type: "emoji", value: "💛" },
  { type: "emoji", value: "✨" },
  { type: "emoji", value: "🎈" },
  { type: "emoji", value: "😄" },
  { type: "emoji", value: "🌈" },
  { type: "emoji", value: "🃏" },
  { type: "icon", value: "fa-solid fa-heart" },
  { type: "icon", value: "fa-solid fa-star" },
  { type: "icon", value: "fa-solid fa-face-smile" },
  { type: "icon", value: "fa-solid fa-sun" }
];

// DOM references
const mainTextEl = document.getElementById("mainText");
const punchlineEl = document.getElementById("punchlineText");
const complimentBtn = document.getElementById("complimentBtn");
const jokeBtn = document.getElementById("jokeBtn");
const cornerTop = document.querySelector(".corner-circle--top-right");
const cornerBottom = document.querySelector(".corner-circle--bottom-left");
const cornerIconTop = document.getElementById("cornerIconTop");
const cornerIconBottom = document.getElementById("cornerIconBottom");

// Track last indices to avoid immediate repetition
let lastComplimentIndex = -1;
let lastJokeIndex = -1;

// Track punchline timeout so we can clear it on new actions
let punchlineTimeoutId = null;

// -------------------------------
// Helper functions
// -------------------------------

function getRandomIndex(length, lastIndex) {
  if (length <= 1) return 0;
  let index;
  do {
    index = Math.floor(Math.random() * length);
  } while (index === lastIndex);
  return index;
}

function getRandomCompliment() {
  const index = getRandomIndex(compliments.length, lastComplimentIndex);
  lastComplimentIndex = index;
  return compliments[index];
}

function getRandomJoke() {
  const index = getRandomIndex(jokes.length, lastJokeIndex);
  lastJokeIndex = index;
  return jokes[index];
}

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Apply random colors and symbols to corner circles
function refreshCorners() {
  const color1 = randomFrom(cornerColors);
  let color2 = color1;
  if (cornerColors.length > 1) {
    while (color2 === color1) {
      color2 = randomFrom(cornerColors);
    }
  }

  cornerTop.style.backgroundColor = color1;
  cornerBottom.style.backgroundColor = color2;

  setCornerSymbol(cornerIconTop, randomFrom(cornerSymbols));
  setCornerSymbol(cornerIconBottom, randomFrom(cornerSymbols));
}

// Set symbol content (emoji or Font Awesome icon)
function setCornerSymbol(targetElement, symbol) {
  if (symbol.type === "emoji") {
    targetElement.textContent = symbol.value;
  } else {
    targetElement.innerHTML = `<i class="${symbol.value}" aria-hidden="true"></i>`;
  }
}

// Clear any pending punchline animations and hide punchline
function resetPunchline() {
  if (punchlineTimeoutId !== null) {
    clearTimeout(punchlineTimeoutId);
    punchlineTimeoutId = null;
  }
  punchlineEl.textContent = "";
  punchlineEl.classList.remove("visible");
}

// -------------------------------
// Actions
// -------------------------------

function showNewCompliment() {
  resetPunchline();
  refreshCorners();

  const text = getRandomCompliment();

  // Simple fade-like effect using small transform change
  mainTextEl.style.opacity = "0";
  mainTextEl.style.transform = "translateY(6px)";
  setTimeout(() => {
    mainTextEl.textContent = text;
    mainTextEl.style.opacity = "1";
    mainTextEl.style.transform = "translateY(0)";
  }, 120);
}

function showNewJoke() {
  resetPunchline();
  refreshCorners();

  const { setup, punchline } = getRandomJoke();

  // Show the setup immediately
  mainTextEl.style.opacity = "0";
  mainTextEl.style.transform = "translateY(6px)";
  setTimeout(() => {
    mainTextEl.textContent = setup;
    mainTextEl.style.opacity = "1";
    mainTextEl.style.transform = "translateY(0)";
  }, 120);

  // Animate punchline in after a short delay
  punchlineTimeoutId = setTimeout(() => {
    punchlineEl.textContent = punchline;
    punchlineEl.classList.add("visible");
  }, 2200); // "a few seconds" delay
}

// -------------------------------
// Event listeners
// -------------------------------

complimentBtn.addEventListener("click", showNewCompliment);
jokeBtn.addEventListener("click", showNewJoke);

// Initialize corners once on load
refreshCorners();
