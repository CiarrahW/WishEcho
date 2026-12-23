import type { User, Wish, Goal } from "./types";
const now = new Date().toISOString();
export const demoUser: User = {
  id: "demo",
  name: "Alex",
  email: "demo@example.com",
  ageRange: "THIRTIES",
  createdAt: now,
};
export const demoWishes: Wish[] = [
  {
    id: "piano",
    content:
      "I want to play the piano, even if I only have fifteen minutes a day.",
    ageRange: "TEENS",
    category: "CREATIVITY",
    status: "ACTIVE",
    authorId: "sample-1",
    createdAt: now,
  },
  {
    id: "project",
    content: "Build something that makes someone else’s day a little easier.",
    ageRange: "TWENTIES",
    category: "CAREER",
    status: "ACTIVE",
    authorId: "sample-2",
    createdAt: now,
  },
  {
    id: "books",
    content: "Read a book every month and keep a journal of what I learn.",
    ageRange: "TEENS",
    category: "PERSONAL_GROWTH",
    status: "ACTIVE",
    authorId: "sample-3",
    createdAt: now,
  },
  {
    id: "trail",
    content: "Take a solo trip somewhere with mountains and no signal.",
    ageRange: "TWENTIES",
    category: "ADVENTURE",
    status: "ACTIVE",
    authorId: "sample-4",
    createdAt: now,
  },
  {
    id: "friend",
    content: "Make more time for the people who make me feel like myself.",
    ageRange: "TWENTIES",
    category: "RELATIONSHIPS",
    status: "ACTIVE",
    authorId: "sample-5",
    createdAt: now,
  },
  {
    id: "walk",
    content: "Make a morning walk my favorite part of the day.",
    ageRange: "TEENS",
    category: "HEALTH",
    status: "ACTIVE",
    authorId: "sample-6",
    createdAt: now,
  },
];
export const makeDemoGoal = (wish: Wish): Goal => ({
  id: "demo-" + wish.id,
  userId: "demo",
  wishId: wish.id,
  status: "IN_PROGRESS",
  createdAt: now,
  wishContent: wish.content,
  wishCategory: wish.category,
});
export const demoGoals: Goal[] = [
  makeDemoGoal(demoWishes[0]),
  { ...makeDemoGoal(demoWishes[2]), status: "COMPLETED" },
];
export const sampleSteps: Record<string, string[]> = {
  piano: [
    "Set aside 15 minutes for piano at the same time today.",
    "Follow one beginner tutorial and practice a simple melody.",
    "Record a short clip and celebrate one thing you improved.",
  ],
  project: [
    "Write down one problem a friend has mentioned recently.",
    "Sketch a tiny solution that you could test this week.",
    "Show the sketch to one person and ask for specific feedback.",
  ],
  books: [
    "Pick a book you genuinely want to read.",
    "Read ten pages before scrolling tonight.",
    "Write one insight you want to remember in your journal.",
  ],
  trail: [
    "Choose one destination that fits your time and budget.",
    "Save a beginner-friendly hiking route and check access.",
    "Put a tentative travel date on your calendar.",
  ],
  friend: [
    "Think of one person you miss catching up with.",
    "Send them a message with two possible times to meet.",
    "Choose a small activity you both enjoy.",
  ],
  walk: [
    "Choose a ten-minute walkable route near home.",
    "Lay out your shoes and headphones tonight.",
    "Take the first walk and notice something new.",
  ],
};
