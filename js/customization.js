// Character and room customization definitions.
window.CHARACTER_OPTIONS = {
  body: [
    { id: "peach",  emoji: "\u{1F9D1}" },
    { id: "warm",   emoji: "\u{1F468}" },
    { id: "dark",   emoji: "\u{1F468}\u{1F3FF}" },
    { id: "fem",    emoji: "\u{1F469}" },
    { id: "fem2",   emoji: "\u{1F469}\u{1F3FD}" }
  ],
  hat: [
    { id: "none",   emoji: "" },
    { id: "cap",    emoji: "\u{1F9E2}" },
    { id: "crown",  emoji: "\u{1F451}" },
    { id: "graduate",emoji: "\u{1F393}" },
    { id: "tophat", emoji: "\u{1F3A9}" }
  ],
  pet: [
    { id: "none",   emoji: "" },
    { id: "cat",    emoji: "\u{1F408}" },
    { id: "dog",    emoji: "\u{1F415}" },
    { id: "dragon", emoji: "\u{1F409}" },
    { id: "owl",    emoji: "\u{1F989}" }
  ],
  accessory: [
    { id: "none",   emoji: "" },
    { id: "glasses",emoji: "\u{1F453}" },
    { id: "book",   emoji: "\u{1F4D6}" },
    { id: "star",   emoji: "\u{1F31F}" }
  ]
};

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
  { id: "guitar",  name: "Guitar",         emoji: "\u{1F3B8}", price: 90,  x: 62, y: 52 }
];

window.GOAL_PRESETS = [15, 30, 45, 60, 90, 120];
