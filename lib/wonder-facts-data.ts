import { shuffleArray } from "@/lib/quiz-shuffle";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * Countries, continents, planets & geography only.
 * Distractors are always the same *kind* of answer as the correct one.
 */
export type WonderFact = {
  id: string;
  category: string;
  question: string;
  correct: string;
  distractors: [string, string, string];
};

export const WONDER_FACTS: WonderFact[] = [
  /* Continents */
  {
    id: "cont-count",
    category: "Continents",
    question: "How many continents are there on Earth (commonly taught)?",
    correct: "7",
    distractors: ["5", "6", "8"],
  },
  {
    id: "cont-largest",
    category: "Continents",
    question: "Which continent is the largest by land area?",
    correct: "Asia",
    distractors: ["Africa", "North America", "Europe"],
  },
  {
    id: "cont-smallest",
    category: "Continents",
    question: "Which continent is the smallest?",
    correct: "Australia",
    distractors: ["Europe", "Antarctica", "South America"],
  },
  {
    id: "cont-amazon",
    category: "Continents",
    question: "Most of the Amazon rainforest is on which continent?",
    correct: "South America",
    distractors: ["Africa", "Asia", "North America"],
  },
  {
    id: "cont-sahara",
    category: "Continents",
    question: "The Sahara Desert covers a huge area mainly on which continent?",
    correct: "Africa",
    distractors: ["Asia", "Australia", "South America"],
  },
  {
    id: "cont-south-pole",
    category: "Continents",
    question: "Which continent is at Earth’s South Pole?",
    correct: "Antarctica",
    distractors: ["Australia", "South America", "Africa"],
  },
  /* Countries */
  {
    id: "country-pyramids",
    category: "Countries",
    question: "The Great Pyramids of Giza are in which country?",
    correct: "Egypt",
    distractors: ["Sudan", "Libya", "Morocco"],
  },
  {
    id: "country-kangaroo",
    category: "Countries",
    question: "Kangaroos are most associated with which country?",
    correct: "Australia",
    distractors: ["New Zealand", "Papua New Guinea", "Indonesia"],
  },
  {
    id: "country-boot",
    category: "Countries",
    question: "Which country is famous for its “boot” shape on the map?",
    correct: "Italy",
    distractors: ["Spain", "Greece", "France"],
  },
  {
    id: "country-statue-liberty",
    category: "Countries",
    question: "The Statue of Liberty stands in which country?",
    correct: "United States",
    distractors: ["Canada", "Mexico", "France"],
  },
  {
    id: "country-china-wall",
    category: "Countries",
    question: "The Great Wall is mainly in which country?",
    correct: "China",
    distractors: ["Japan", "Mongolia", "India"],
  },
  {
    id: "country-eiffel",
    category: "Countries",
    question: "The Eiffel Tower is in which country?",
    correct: "France",
    distractors: ["Germany", "Italy", "Spain"],
  },
  {
    id: "country-taj",
    category: "Countries",
    question: "The Taj Mahal is in which country?",
    correct: "India",
    distractors: ["Pakistan", "Bangladesh", "Nepal"],
  },
  {
    id: "country-uk-shakespeare",
    category: "Countries",
    question: "William Shakespeare was from which country?",
    correct: "England",
    distractors: ["Scotland", "Ireland", "Wales"],
  },
  {
    id: "country-mexico-food",
    category: "Countries",
    question: "Tacos and mariachi music are strongly tied to which country?",
    correct: "Mexico",
    distractors: ["Spain", "Colombia", "Argentina"],
  },
  /* Capitals */
  {
    id: "cap-france",
    category: "Capitals",
    question: "What is the capital of France?",
    correct: "Paris",
    distractors: ["Lyon", "Marseille", "Toulouse"],
  },
  {
    id: "cap-uk",
    category: "Capitals",
    question: "What is the capital of the United Kingdom?",
    correct: "London",
    distractors: ["Manchester", "Birmingham", "Edinburgh"],
  },
  {
    id: "cap-egypt",
    category: "Capitals",
    question: "What is the capital of Egypt?",
    correct: "Cairo",
    distractors: ["Alexandria", "Giza", "Luxor"],
  },
  {
    id: "cap-japan",
    category: "Capitals",
    question: "What is the capital of Japan?",
    correct: "Tokyo",
    distractors: ["Osaka", "Kyoto", "Yokohama"],
  },
  {
    id: "cap-canada",
    category: "Capitals",
    question: "What is the capital of Canada?",
    correct: "Ottawa",
    distractors: ["Toronto", "Vancouver", "Montreal"],
  },
  {
    id: "cap-australia",
    category: "Capitals",
    question: "What is the capital of Australia?",
    correct: "Canberra",
    distractors: ["Sydney", "Melbourne", "Brisbane"],
  },
  {
    id: "cap-brazil",
    category: "Capitals",
    question: "What is the capital of Brazil?",
    correct: "Brasília",
    distractors: ["Rio de Janeiro", "São Paulo", "Salvador"],
  },
  {
    id: "cap-usa",
    category: "Capitals",
    question: "What is the capital of the United States?",
    correct: "Washington, D.C.",
    distractors: ["New York", "Los Angeles", "Chicago"],
  },
  {
    id: "cap-germany",
    category: "Capitals",
    question: "What is the capital of Germany?",
    correct: "Berlin",
    distractors: ["Munich", "Hamburg", "Frankfurt"],
  },
  {
    id: "cap-spain",
    category: "Capitals",
    question: "What is the capital of Spain?",
    correct: "Madrid",
    distractors: ["Barcelona", "Seville", "Valencia"],
  },
  {
    id: "cap-russia",
    category: "Capitals",
    question: "What is the capital of Russia?",
    correct: "Moscow",
    distractors: ["Saint Petersburg", "Novosibirsk", "Yekaterinburg"],
  },
  /* Planets (solar system) */
  {
    id: "planet-closest-sun",
    category: "Planets",
    question: "Which planet is closest to the Sun?",
    correct: "Mercury",
    distractors: ["Venus", "Earth", "Mars"],
  },
  {
    id: "planet-largest",
    category: "Planets",
    question: "Which planet is the largest in our solar system?",
    correct: "Jupiter",
    distractors: ["Saturn", "Neptune", "Uranus"],
  },
  {
    id: "planet-rings",
    category: "Planets",
    question: "Which planet is famous for its bright ring system?",
    correct: "Saturn",
    distractors: ["Jupiter", "Uranus", "Neptune"],
  },
  {
    id: "planet-red",
    category: "Planets",
    question: "Which planet is often called the Red Planet?",
    correct: "Mars",
    distractors: ["Venus", "Mercury", "Jupiter"],
  },
  {
    id: "planet-third",
    category: "Planets",
    question: "Which planet is third from the Sun?",
    correct: "Earth",
    distractors: ["Venus", "Mars", "Mercury"],
  },
  {
    id: "planet-coldest",
    category: "Planets",
    question: "Which planet is often the coldest in our solar system?",
    correct: "Neptune",
    distractors: ["Uranus", "Saturn", "Jupiter"],
  },
  {
    id: "planet-dwarf",
    category: "Planets",
    question: "Which used to be called the ninth planet and is now a dwarf planet?",
    correct: "Pluto",
    distractors: ["Eris", "Ceres", "Haumea"],
  },
  /* Geography — oceans, rivers, mountains (homogeneous options) */
  {
    id: "ocean-largest",
    category: "Geography",
    question: "Which ocean is the largest?",
    correct: "Pacific Ocean",
    distractors: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean"],
  },
  {
    id: "ocean-smallest",
    category: "Geography",
    question: "Which ocean is the smallest?",
    correct: "Arctic Ocean",
    distractors: ["Southern Ocean", "Indian Ocean", "Atlantic Ocean"],
  },
  {
    id: "ocean-atlantic",
    category: "Geography",
    question: "Which ocean lies between the Americas and Europe/Africa?",
    correct: "Atlantic Ocean",
    distractors: ["Pacific Ocean", "Indian Ocean", "Arctic Ocean"],
  },
  {
    id: "river-longest",
    category: "Geography",
    question: "Which river is often considered the longest in the world?",
    correct: "Nile",
    distractors: ["Amazon", "Yangtze", "Mississippi"],
  },
  {
    id: "mountain-highest",
    category: "Geography",
    question: "What is the highest mountain above sea level on Earth?",
    correct: "Mount Everest",
    distractors: ["K2", "Kangchenjunga", "Lhotse"],
  },
  {
    id: "range-longest",
    category: "Geography",
    question: "Which mountain range runs along the west of South America?",
    correct: "Andes",
    distractors: ["Rocky Mountains", "Alps", "Himalayas"],
  },
  {
    id: "desert-largest",
    category: "Geography",
    question: "Which hot desert is the largest in the world?",
    correct: "Sahara",
    distractors: ["Arabian Desert", "Gobi Desert", "Kalahari Desert"],
  },
  {
    id: "lake-largest-fresh",
    category: "Geography",
    question: "Which is the largest freshwater lake by surface area?",
    correct: "Lake Superior",
    distractors: ["Lake Victoria", "Lake Huron", "Lake Michigan"],
  },
];

export type WonderQuestion = {
  id: string;
  category: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};

function factToQuestion(f: WonderFact): WonderQuestion {
  const all = [f.correct, f.distractors[0], f.distractors[1], f.distractors[2]];
  const shuffled = shuffleArray(all);
  const correctIndex = shuffled.indexOf(f.correct) as 0 | 1 | 2 | 3;
  return {
    id: f.id,
    category: f.category,
    prompt: f.question,
    options: shuffled as [string, string, string, string],
    correctIndex,
  };
}

const QUESTIONS_PER_ROUND = 10;

/** Ten unique questions for a fixed round. */
export function buildWonderQuizSet(): WonderQuestion[] {
  if (WONDER_FACTS.length < QUESTIONS_PER_ROUND) {
    throw new Error("Not enough wonder facts in the bank.");
  }
  const picked = shuffleArray(WONDER_FACTS).slice(0, QUESTIONS_PER_ROUND);
  return picked.map(factToQuestion);
}

/** Random question (options reshuffled each time). */
export function randomWonderQuestion(): WonderQuestion {
  const f = WONDER_FACTS[randInt(0, WONDER_FACTS.length - 1)];
  return factToQuestion(f);
}

/**
 * Picks a fact not yet used in this session. Updates `usedIds`.
 * When every fact has been shown once, clears `usedIds` and starts a new cycle.
 */
export function nextUniqueWonderQuestion(usedIds: Set<string>): WonderQuestion {
  const available = WONDER_FACTS.filter((f) => !usedIds.has(f.id));
  if (available.length === 0) {
    usedIds.clear();
    return nextUniqueWonderQuestion(usedIds);
  }
  const f = available[randInt(0, available.length - 1)];
  usedIds.add(f.id);
  return factToQuestion(f);
}
