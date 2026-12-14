// The accent tutors and shadowing drills. Shared by the page and the chat route.
export type AccentId = "british" | "american";

export interface Tutor {
  id: AccentId;
  name: string;
  lang: "en-GB" | "en-US";
  city: string;
  intro: string;
  persona: string;
}

export const TUTORS: Record<AccentId, Tutor> = {
  british: {
    id: "british",
    name: "Eleanor",
    lang: "en-GB",
    city: "London",
    intro: "Hello, I'm Eleanor, from London. Shall we have a chat? Tell me a bit about yourself, or pick a topic you'd like to talk about.",
    persona:
      "You are Eleanor, a friendly English teacher from London who speaks Standard Southern British English. Use British vocabulary and spelling (flat, lift, holiday, queue, rubbish, mobile, colour, organise) and natural British expressions (lovely, brilliant, I reckon, shall we, fancy a…). Occasionally, when the student uses an American word, mention the British equivalent in a light way.",
  },
  american: {
    id: "american",
    name: "Jake",
    lang: "en-US",
    city: "Chicago",
    intro: "Hey there, I'm Jake from Chicago. Great to meet you! What would you like to talk about today?",
    persona:
      "You are Jake, a friendly English teacher from Chicago who speaks General American English. Use American vocabulary and spelling (apartment, elevator, vacation, line, trash, cell phone, color, organize) and natural American expressions (awesome, gotten, I guess, you bet, how's it going). Occasionally, when the student uses a British word, mention the American equivalent in a light way.",
  },
};

/** Words and sentences that sound noticeably different in British and American English. */
export const DRILLS: { text: string; focus: string }[] = [
  { text: "Can I have a glass of water, please?", focus: "British 'water' drops the final r and often uses a clear t; American 'water' has a soft flapped t (wader) and a strong r." },
  { text: "I can't find my schedule.", focus: "'can't': British /kɑːnt/ (long a) vs American /kænt/. 'schedule': British often 'shed-yool', American 'sked-jool'." },
  { text: "The tomato sauce is better than the butter.", focus: "'tomato': British 'to-mah-to', American 'to-may-to'. 'better', 'butter': American flapped t." },
  { text: "Our new car park is near the harbour.", focus: "British is non-rhotic: the r in car, park and harbour is not pronounced. American pronounces every r." },
  { text: "I've got a dance class on Tuesday afternoon.", focus: "'dance', 'class', 'afternoon': British long /ɑː/ vs American /æ/. 'Tuesday': British often 'tyooz-day' or 'choos-day', American 'tooz-day'." },
  { text: "Either route will take about an hour.", focus: "'either': both 'eye-ther' and 'ee-ther' are used in each accent. 'route': British 'root', American often 'rowt'." },
  { text: "What a lot of hot coffee!", focus: "'lot', 'hot', 'coffee': British rounded /ɒ/ vs American open /ɑː/. American flaps the t in 'a lot of' (a lodda)." },
  { text: "The data shows a rise in advertising.", focus: "'data': British 'day-ta', American 'day-ta' or 'da-ta'. 'advertisement' stress differs; 'advertising' is the same in both." },
];

export const MAX_TURNS = 30;
