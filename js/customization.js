// Character and room customization definitions.
window.CHARACTER_OPTIONS = {
  body: [
    { id: "peach",  emoji: "\u{1F9D1}" },
    { id: "warm",   emoji: "\u{1F468}" },
    { id: "dark",   emoji: "\u{1F468}\u{1F3FF}" },
    { id: "fem",    emoji: "\u{1F469}" },
    { id: "fem2",   emoji: "\u{1F469}\u{1F3FD}" },
    { id: "ninja",  emoji: "\u{1F977}" },
    { id: "wizard", emoji: "\u{1F9D9}" },
    { id: "mage",   emoji: "\u{1F9DD}" },
    { id: "robot",  emoji: "\u{1F916}" },
    { id: "alien",  emoji: "\u{1F47D}" },
    { id: "tungtung", emoji: "\u{1FAB5}" }
  ],
  hat: [
    { id: "none",    emoji: "" },
    { id: "cap",     emoji: "\u{1F9E2}" },
    { id: "crown",   emoji: "\u{1F451}" },
    { id: "graduate",emoji: "\u{1F393}" },
    { id: "tophat",  emoji: "\u{1F3A9}" },
    { id: "helmet",  emoji: "\u{26D1}\u{FE0F}" },
    { id: "party",   emoji: "\u{1F389}" }
  ],
  pet: [
    { id: "none",   emoji: "" },
    { id: "cat",    emoji: "\u{1F408}" },
    { id: "dog",    emoji: "\u{1F415}" },
    { id: "dragon", emoji: "\u{1F409}" },
    { id: "owl",    emoji: "\u{1F989}" },
    { id: "fox",    emoji: "\u{1F98A}" },
    { id: "unicorn",emoji: "\u{1F984}" },
    { id: "panda",  emoji: "\u{1F43C}" },
    { id: "tung",   emoji: "\u{1FA98}" }
  ],
  accessory: [
    { id: "none",   emoji: "" },
    { id: "glasses",emoji: "\u{1F453}" },
    { id: "book",   emoji: "\u{1F4D6}" },
    { id: "star",   emoji: "\u{1F31F}" },
    { id: "sword",  emoji: "\u{2694}\u{FE0F}" },
    { id: "wand",   emoji: "\u{1FA84}" },
    { id: "laptop", emoji: "\u{1F4BB}" },
    { id: "bat",    emoji: "\u{1F3CF}" },
    { id: "drum",   emoji: "\u{1F941}" }
  ],
  outfit: [
    { id: "casual",   name: "Casual",   color: "#5a8fff" },
    { id: "scholar",  name: "Scholar",  color: "#b57edc" },
    { id: "mystic",   name: "Mystic",   color: "#22d3ee" },
    { id: "fire",     name: "Fire",     color: "#f97316" },
    { id: "forest",   name: "Forest",   color: "#34d399" },
    { id: "night",    name: "Night",    color: "#1e1b4b" },
    { id: "candy",    name: "Candy",    color: "#f472b6" },
    { id: "gold",     name: "Gold",     color: "#eab308" }
  ]
};

// Preset character archetypes. Picking one applies its look; user can still tweak pieces.
window.CHARACTER_PRESETS = [
  { id: "scholar",   name: "The Scholar",   emoji: "\u{1F4DA}", config: { body: "fem",    hat: "graduate", pet: "owl",     accessory: "book",    outfit: "scholar" } },
  { id: "wizard",    name: "The Wizard",    emoji: "\u{1F52E}", config: { body: "wizard", hat: "none",     pet: "dragon",  accessory: "wand",    outfit: "mystic" } },
  { id: "coder",     name: "The Coder",     emoji: "\u{1F4BB}", config: { body: "peach",  hat: "cap",      pet: "cat",     accessory: "laptop",  outfit: "night" } },
  { id: "knight",    name: "The Knight",    emoji: "\u{2694}\u{FE0F}", config: { body: "warm", hat: "helmet", pet: "dog", accessory: "sword", outfit: "fire" } },
  { id: "explorer",  name: "The Explorer",  emoji: "\u{1F5FA}\u{FE0F}", config: { body: "fem2", hat: "cap", pet: "fox",    accessory: "glasses", outfit: "forest" } },
  { id: "royal",     name: "The Royal",     emoji: "\u{1F451}", config: { body: "dark",   hat: "crown",    pet: "unicorn", accessory: "star",    outfit: "gold" } },
  { id: "partier",   name: "The Partier",   emoji: "\u{1F389}", config: { body: "peach",  hat: "party",    pet: "panda",   accessory: "star",    outfit: "candy" } },
  { id: "android",   name: "The Android",   emoji: "\u{1F916}", config: { body: "robot",  hat: "none",     pet: "none",    accessory: "laptop",  outfit: "mystic" } },
  { id: "ninja",     name: "The Ninja",     emoji: "\u{1F977}", config: { body: "ninja",  hat: "none",     pet: "cat",     accessory: "sword",   outfit: "night" } },
  { id: "starchild", name: "The Starchild", emoji: "\u{1F31F}", config: { body: "alien",  hat: "none",     pet: "owl",     accessory: "star",    outfit: "mystic" } },
  { id: "tungtungsahur", name: "Tung Tung Sahur", emoji: "\u{1FA98}", config: { body: "tungtung", hat: "none", pet: "tung", accessory: "bat", outfit: "night" } }
];

window.ROOM_ITEMS = [
  { id: "desk",    name: "Study desk",     emoji: "\u{1F5A5}\u{FE0F}", price: 50,  x: 20, y: 60 },
  { id: "lamp",    name: "Cozy lamp",      emoji: "\u{1F4A1}", price: 30,  x: 12, y: 40 },
  { id: "plant",   name: "Plant friend",   emoji: "\u{1FAB4}", price: 40,  x: 82, y: 55 },
  { id: "books",   name: "Bookshelf",      emoji: "\u{1F4DA}", price: 80,  x: 70, y: 58 },
  { id: "cat",     name: "Study cat",      emoji: "\u{1F408}", price: 120, x: 45, y: 68 },
  { id: "clock",   name: "Wall clock",     emoji: "\u{1F551}", price: 25,  x: 50, y: 20 },
  { id: "trophy",  name: "Trophy",         emoji: "\u{1F3C6}", price: 150, x: 30, y: 40 },
  { id: "window",  name: "Window view",    emoji: "\u{1F304}", price: 60,  x: 88, y: 25 },
  { id: "coffee",  name: "Coffee mug",     emoji: "\u{2615}",  price: 20,  x: 28, y: 55 },
  { id: "guitar",  name: "Guitar",         emoji: "\u{1F3B8}", price: 90,  x: 62, y: 52 },
  { id: "tungtung",name: "Tung Tung Sahur",emoji: "\u{1FA98}", price: 200, x: 52, y: 30 },
  { id: "drumkit", name: "Sahur drum",     emoji: "\u{1F941}", price: 110, x: 10, y: 25 }
];

window.GOAL_PRESETS = [15, 30, 45, 60, 90, 120];
