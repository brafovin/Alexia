// Learning content organized by tracks. Each lesson = 1 question.
// Tracks: languages, coding, general.
window.TRACKS = [
  {
    id: "spanish",
    category: "languages",
    name: "Spanish basics",
    emoji: "\u{1F1EA}\u{1F1F8}",
    lessons: [
      { q: 'How do you say "Hello"?', options: ["Hola", "Adios", "Gracias", "Amigo"], a: 0 },
      { q: 'What does "Gracias" mean?', options: ["Please", "Thank you", "Sorry", "Goodbye"], a: 1 },
      { q: 'Translate "water"', options: ["Leche", "Pan", "Agua", "Vino"], a: 2 },
      { q: 'Translate "cat"', options: ["Perro", "Gato", "Pato", "Gallo"], a: 1 },
      { q: '"Buenos dias" means...', options: ["Good night", "Good morning", "Good afternoon", "Goodbye"], a: 1 },
      { q: 'Translate "I am"', options: ["Yo tengo", "Yo soy", "Tu eres", "El es"], a: 1 },
      { q: 'Translate "book"', options: ["Libro", "Lobo", "Lapiz", "Libre"], a: 0 },
      { q: '"Por favor" means', options: ["Thank you", "Please", "Welcome", "Sorry"], a: 1 }
    ]
  },
  {
    id: "french",
    category: "languages",
    name: "French basics",
    emoji: "\u{1F1EB}\u{1F1F7}",
    lessons: [
      { q: '"Bonjour" means?', options: ["Goodbye", "Hello", "Thanks", "Please"], a: 1 },
      { q: 'Translate "cheese"', options: ["Pain", "Fromage", "Beurre", "Lait"], a: 1 },
      { q: 'Translate "I am"', options: ["Tu es", "Il est", "Je suis", "Nous sommes"], a: 2 },
      { q: '"Merci" means', options: ["Sorry", "Yes", "Thank you", "No"], a: 2 },
      { q: 'Translate "dog"', options: ["Chat", "Chien", "Chose", "Chaud"], a: 1 },
      { q: '"Au revoir" means', options: ["Goodbye", "Hello", "Welcome", "Please"], a: 0 },
      { q: 'Translate "bread"', options: ["Pomme", "Pain", "Poire", "Poisson"], a: 1 }
    ]
  },
  {
    id: "javascript",
    category: "coding",
    name: "JavaScript foundations",
    emoji: "\u{1F4BB}",
    lessons: [
      { q: "Which keyword declares a block-scoped variable?", options: ["var", "let", "function", "def"], a: 1 },
      { q: "What does JSON stand for?", options: ["Java Source Object Notation", "JavaScript Object Notation", "Just Scripted Object Net", "Joined String Object Notation"], a: 1 },
      { q: "Which runs first in strict equality: 0 === '0'?", options: ["true", "false", "error", "undefined"], a: 1 },
      { q: "typeof null is...", options: ["'null'", "'undefined'", "'object'", "'number'"], a: 2 },
      { q: "Which method adds to end of array?", options: ["push", "pop", "shift", "slice"], a: 0 },
      { q: "Which turns a string into uppercase?", options: [".upper()", ".toUpperCase()", ".upcase()", ".capitalize()"], a: 1 },
      { q: "Arrow function that returns x*2", options: ["function(x){x*2}", "(x)=>x*2", "x->x*2", "lambda x: x*2"], a: 1 }
    ]
  },
  {
    id: "python",
    category: "coding",
    name: "Python essentials",
    emoji: "\u{1F40D}",
    lessons: [
      { q: "How do you print Hi?", options: ["echo 'Hi'", "print('Hi')", "console.log('Hi')", "puts 'Hi'"], a: 1 },
      { q: "Which is a list?", options: ["(1,2)", "{1,2}", "[1,2]", "<1,2>"], a: 2 },
      { q: "len('abc') equals?", options: ["2", "3", "4", "Error"], a: 1 },
      { q: "Which is NOT a Python keyword?", options: ["def", "lambda", "function", "yield"], a: 2 },
      { q: "How to start a comment?", options: ["//", "#", "/* */", "--"], a: 1 },
      { q: "Create a dict:", options: ["{a=1}", "{'a':1}", "[a:1]", "(a=1)"], a: 1 }
    ]
  },
  {
    id: "network",
    category: "coding",
    name: "IT & networking",
    emoji: "\u{1F310}",
    lessons: [
      { q: "HTTP status for Not Found?", options: ["200", "301", "404", "500"], a: 2 },
      { q: "DNS converts:", options: ["IP to MAC", "Domain to IP", "HTTP to HTTPS", "Packet to frame"], a: 1 },
      { q: "Which port for HTTPS?", options: ["22", "80", "443", "8080"], a: 2 },
      { q: "TCP is...", options: ["Connectionless", "Connection-oriented", "Broadcast-only", "Stateless only"], a: 1 },
      { q: "SSH default port?", options: ["21", "22", "23", "25"], a: 1 },
      { q: "Which is a private IP?", options: ["8.8.8.8", "192.168.1.1", "172.217.14.238", "1.1.1.1"], a: 1 }
    ]
  },
  {
    id: "trivia",
    category: "general",
    name: "General knowledge",
    emoji: "\u{1F4DA}",
    lessons: [
      { q: "Capital of Japan?", options: ["Kyoto", "Tokyo", "Osaka", "Sapporo"], a: 1 },
      { q: "Chemical symbol for gold?", options: ["Go", "Gd", "Au", "Ag"], a: 2 },
      { q: "Planet closest to the sun?", options: ["Venus", "Earth", "Mars", "Mercury"], a: 3 },
      { q: "Who painted the Mona Lisa?", options: ["Van Gogh", "Picasso", "Da Vinci", "Monet"], a: 2 },
      { q: "Largest ocean?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], a: 3 },
      { q: "Speed of light (approx)?", options: ["3e5 km/s", "3e8 m/s", "3e6 m/s", "3e10 m/s"], a: 1 },
      { q: "Shakespeare wrote...", options: ["Odyssey", "Hamlet", "Iliad", "Inferno"], a: 1 }
    ]
  },
  {
    id: "memory",
    category: "general",
    name: "Memory training",
    emoji: "\u{1F9E0}",
    lessons: [
      { q: "Recall: 7 2 9 — which was first?", options: ["2", "9", "7", "0"], a: 2 },
      { q: "Recall: red, blue, green — the middle?", options: ["red", "blue", "green", "yellow"], a: 1 },
      { q: "Recall: moon, sun, star — the last?", options: ["moon", "sun", "star", "comet"], a: 2 },
      { q: "Recall: 1 4 1 5 9 — the 3rd digit?", options: ["1", "4", "5", "9"], a: 0 },
      { q: "Which shape wasn't mentioned: circle, square, triangle?", options: ["circle", "hexagon", "triangle", "square"], a: 1 },
      { q: "Recall: cat, dog, fish — the 2nd?", options: ["cat", "fish", "dog", "bird"], a: 2 }
    ]
  }
];

window.CATEGORIES = {
  languages: { label: "Languages", emoji: "\u{1F5E3}\u{FE0F}" },
  coding: { label: "Coding & IT", emoji: "\u{1F4BB}" },
  general: { label: "General knowledge", emoji: "\u{1F4DA}" }
};
