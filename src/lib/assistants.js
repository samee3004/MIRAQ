import { PenLine, Code2, GraduationCap, Telescope, Sparkles, MessageCircle } from 'lucide-react';

export const ASSISTANTS = [
  {
    key: 'writing',
    name: 'Writing',
    icon: PenLine,
    tagline: 'Draft, edit and find the right tone.',
    description: 'Turn rough notes into clean prose, tighten an email, or rework a paragraph until it says what you mean.',
    starters: ['Make this email shorter and warmer', 'Outline a 600-word blog post about remote work', 'Rewrite my intro so it hooks in one line'],
  },
  {
    key: 'coding',
    name: 'Coding',
    icon: Code2,
    tagline: 'Write, review and debug code.',
    description: 'Explain unfamiliar code, track down a bug, or sketch an implementation with the trade-offs spelled out.',
    starters: ['Review this function for bugs and edge cases', 'Write a debounce hook in React', 'Explain the difference between JWT and sessions'],
  },
  {
    key: 'learning',
    name: 'Learning',
    icon: GraduationCap,
    tagline: 'Understand a topic from the ground up.',
    description: 'Get concepts explained at your level, with examples and quick questions to check what stuck.',
    starters: ['Explain how databases index data, simply', 'Quiz me on the French Revolution', 'Teach me recursion with three examples'],
  },
  {
    key: 'research',
    name: 'Research',
    icon: Telescope,
    tagline: 'Structure a question and weigh the evidence.',
    description: 'Break a topic into parts, compare positions, and keep what is known separate from what is guessed.',
    starters: ['Compare SQL and NoSQL for a booking app', 'What are the main arguments for and against a four-day week?', 'Help me plan a literature review on sleep and memory'],
  },
  {
    key: 'creative',
    name: 'Creative',
    icon: Sparkles,
    tagline: 'Generate ideas and push past the first draft.',
    description: 'Names, plots, taglines, worlds. Ask for ten directions, then pick one to develop.',
    starters: ['Give me ten names for a coffee roastery', 'Pitch three plots for a lighthouse mystery', 'Write a toast for my sister’s wedding'],
  },
];

export const GENERAL = {
  key: 'general',
  name: 'General',
  icon: MessageCircle,
  tagline: 'Ask anything.',
  starters: ['Explain quantum computing like I’m new to it', 'Help me plan a week of healthy dinners', 'What should I consider before learning Rust?'],
};

export const getAssistant = (key) => ASSISTANTS.find((a) => a.key === key) || GENERAL;
