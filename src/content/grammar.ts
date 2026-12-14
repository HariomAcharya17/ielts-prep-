// Grammar lessons focused on what IELTS examiners reward under
// "Grammatical Range and Accuracy". Written for this project.
export interface SeedGrammar {
  slug: string;
  title: string;
  level: "B1" | "B2" | "C1";
  summary: string;
  ieltsUse: string;
  body: string[];
  examples: { right: string; wrong?: string; note?: string }[];
  quiz: { q: string; options: string[]; answer: number; why: string }[];
}

export const grammar: SeedGrammar[] = [
  {
    slug: "articles",
    title: "Articles: a, an, the and no article",
    level: "B1",
    summary: "The most common error in IELTS writing. Small words, big effect on accuracy.",
    ieltsUse: "Every task. Missing or extra articles lower your Grammatical Range and Accuracy score.",
    body: [
      "Use a/an with a singular countable noun mentioned for the first time or meaning 'one of many': a problem, an increase.",
      "Use the when the reader knows which one you mean: because it was mentioned before, because there is only one, or because a phrase defines it (the number of cars, the rise in prices).",
      "Use no article with plural or uncountable nouns used in a general sense: Technology changes lives. Children need exercise.",
      "In Task 1, data words usually take the: the percentage, the proportion, the figure for 2015.",
    ],
    examples: [
      { right: "The number of visitors rose sharply.", wrong: "Number of visitors rose sharply.", note: "'the number of' is fixed." },
      { right: "Education is important for development.", wrong: "The education is important for the development.", note: "General uncountable nouns take no article." },
      { right: "This is an important issue.", wrong: "This is important issue.", note: "Singular countable noun needs an article." },
    ],
    quiz: [
      { q: "___ proportion of students who studied abroad doubled.", options: ["A", "The", "(no article)"], answer: 1, why: "'of students who…' defines which proportion, so 'the'." },
      { q: "Many people believe that ___ money cannot buy happiness.", options: ["the", "a", "(no article)"], answer: 2, why: "Money in general, uncountable: no article." },
      { q: "There was ___ dramatic fall in sales in 2020.", options: ["a", "the", "(no article)"], answer: 0, why: "First mention of a singular countable noun." },
      { q: "___ internet has changed how we work.", options: ["An", "The", "(no article)"], answer: 1, why: "'the internet' is a fixed expression: there is only one." },
    ],
  },
  {
    slug: "tenses-for-task-1",
    title: "Tenses for describing data",
    level: "B1",
    summary: "Choose past simple, present perfect or future forms from the dates on the chart.",
    ieltsUse: "Writing Task 1. Wrong tenses are easy to spot and cost accuracy marks.",
    body: [
      "Past dates (2005, 2015): past simple. Sales rose, peaked, fell.",
      "Data up to now with no end date: present perfect. The figure has increased steadily.",
      "Projections (2030, 2050): will, is expected to, is predicted to. Usage is predicted to reach 90%.",
      "No time given (a table of facts): present simple. Men spend more time on exercise.",
    ],
    examples: [
      { right: "Between 2000 and 2015, visitors to the museum rose from 320,000 to 480,000.", wrong: "Between 2000 and 2015, visitors to the museum have risen…", note: "Finished period: past simple." },
      { right: "By 2040, the figure is expected to exceed 70%.", note: "Future projection." },
    ],
    quiz: [
      { q: "In 2010, the number of cars ___ 2 million.", options: ["has reached", "reached", "reaches"], answer: 1, why: "A finished past year takes past simple." },
      { q: "According to the forecast, demand ___ by 2050.", options: ["doubled", "will double", "has doubled"], answer: 1, why: "A future projection." },
      { q: "The table shows that older people ___ more television than younger people.", options: ["watch", "watched", "will watch"], answer: 0, why: "No time given: present simple." },
    ],
  },
  {
    slug: "comparatives",
    title: "Comparing figures",
    level: "B2",
    summary: "Comparatives, superlatives and proportion language for clear comparisons.",
    ieltsUse: "Writing Task 1 needs comparisons 'where relevant'; Task 2 and Speaking Part 3 use them too.",
    body: [
      "Short adjectives: higher, the highest. Long adjectives: more popular, the most popular.",
      "Show the size of a difference: slightly higher, considerably lower, almost twice as high as, three times as many as.",
      "Use 'as … as' for equality: The figure for the North was almost as high as that for the West.",
      "Avoid repeating nouns with 'that of' and 'those of': The rate in the South was lower than that in the North.",
    ],
    examples: [
      { right: "The West had the highest rate in every year.", wrong: "The West had the most high rate.", note: "One-syllable adjective: -est." },
      { right: "Young people spent over three times as many hours on social media as those aged 45–64.", note: "Multiplier + as … as." },
      { right: "The rate in the South was lower than that in the North.", wrong: "The rate in the South was lower than the North.", note: "Compare rate with rate, not with a region." },
    ],
    quiz: [
      { q: "Visitors to the garden were ___ than those to the castle in 2020.", options: ["more numerous", "most numerous", "numerouser"], answer: 0, why: "Long adjective comparative: more + adjective." },
      { q: "Exercise time was roughly ___ for all age groups.", options: ["similar", "the same as", "more similar than"], answer: 0, why: "'roughly similar' needs no comparison target." },
      { q: "In 2025, access in the North was ___ than in 2005.", options: ["more than twice as high", "more than twice higher", "twice more higher"], answer: 0, why: "Correct multiplier pattern: twice as high (as)." },
    ],
  },
  {
    slug: "complex-sentences",
    title: "Complex sentences and relative clauses",
    level: "B2",
    summary: "Combine ideas with who, which, that, where, whose and subordinating conjunctions.",
    ieltsUse: "Band 6 needs 'a mix of simple and complex sentence forms'; band 7 needs 'a variety of complex structures'.",
    body: [
      "Defining relative clauses identify the noun and use no commas: Students who work part-time often struggle.",
      "Non-defining clauses add extra information between commas, and cannot use 'that': My city, which is on the coast, attracts tourists.",
      "Subordinating conjunctions join a dependent clause: although, because, while, unless, even if, so that.",
      "Do not join two full sentences with only a comma (comma splice). Use a full stop, a semicolon or a conjunction.",
    ],
    examples: [
      { right: "Countries that invest in education tend to grow faster.", note: "Defining clause, no commas." },
      { right: "Online learning, which became common in 2020, is now widely accepted.", wrong: "Online learning, that became common in 2020, …", note: "Non-defining clauses cannot use 'that'." },
      { right: "Although cars are convenient, they cause congestion.", wrong: "Cars are convenient, they cause congestion.", note: "Avoid comma splices." },
    ],
    quiz: [
      { q: "People ___ live in cities often have long commutes.", options: ["which", "who", "whose"], answer: 1, why: "'who' for people." },
      { q: "Paris, ___ is the capital of France, has many museums.", options: ["that", "which", "who"], answer: 1, why: "Non-defining clause about a thing: which." },
      { q: "Which sentence is correct?", options: ["Prices rose, demand fell.", "Prices rose; consequently, demand fell.", "Prices rose consequently demand fell."], answer: 1, why: "A semicolon plus a linking adverb avoids a comma splice." },
    ],
  },
  {
    slug: "conditionals",
    title: "Conditionals for arguments and speculation",
    level: "B2",
    summary: "Zero, first, second and third conditionals, and mixed forms, to argue and hypothesise.",
    ieltsUse: "Task 2 solutions and Speaking Part 3 ('What would happen if…?').",
    body: [
      "Zero: general truths. If people exercise, they sleep better.",
      "First: real future possibility. If the government raises fuel tax, fewer people will drive.",
      "Second: unreal or unlikely present/future. If public transport were free, congestion would fall.",
      "Third: unreal past. If the city had built more roads, traffic might have improved.",
      "Use 'unless' for 'if … not', and 'provided that' for strong conditions.",
    ],
    examples: [
      { right: "If university were free, more students from poor families would apply.", wrong: "If university will be free, more students would apply.", note: "Never 'will' in the if-clause." },
      { right: "Unless action is taken, the problem will grow.", note: "'unless' = 'if not'." },
    ],
    quiz: [
      { q: "If governments ___ more in public transport, fewer people would drive.", options: ["invest", "invested", "will invest"], answer: 1, why: "Second conditional: past simple in the if-clause." },
      { q: "If I ___ about the course earlier, I would have applied.", options: ["knew", "had known", "would know"], answer: 1, why: "Third conditional: past perfect." },
      { q: "___ cities reduce car use, air pollution will continue to rise.", options: ["Unless", "If", "Provided that"], answer: 0, why: "'unless' = 'if they do not'." },
    ],
  },
  {
    slug: "passive-voice",
    title: "The passive voice",
    level: "B2",
    summary: "Focus on the action, not the person who did it. Essential for processes and formal writing.",
    ieltsUse: "Task 1 process diagrams and maps; formal tone in Task 2.",
    body: [
      "Form: be + past participle. The clay is heated. The bridge was built in 1990.",
      "Use it when the doer is unknown, unimportant or obvious: The data were collected over two weeks.",
      "In process diagrams, use present simple passive throughout: First, the beans are picked. Next, they are dried.",
      "Impersonal passives are useful in Task 2: It is often argued that… It is widely believed that…",
    ],
    examples: [
      { right: "The leaves are dried in the sun for three days.", wrong: "The leaves dry in the sun for three days by workers.", note: "Process: present simple passive." },
      { right: "It is widely believed that exercise reduces stress.", note: "Impersonal passive for general opinions." },
    ],
    quiz: [
      { q: "After harvesting, the grapes ___ to the factory.", options: ["transport", "are transported", "transported"], answer: 1, why: "Process: present simple passive." },
      { q: "The first bicycle ___ in Germany in 1817.", options: ["was invented", "invented", "has been invented"], answer: 0, why: "Past event, doer not the focus." },
      { q: "It ___ that technology isolates people.", options: ["often argues", "is often argued", "often argued"], answer: 1, why: "Impersonal passive: it is + past participle + that." },
    ],
  },
  {
    slug: "subject-verb-agreement",
    title: "Subject–verb agreement",
    level: "B1",
    summary: "Singular subjects take singular verbs, even when the subject is long.",
    ieltsUse: "Frequent error that examiners notice in both Writing and Speaking.",
    body: [
      "Find the head noun: The number of students IS rising (head noun: number). A number of students ARE late (meaning: many students).",
      "Uncountable nouns take singular verbs: Information is…, Research shows…, Advice was…",
      "Everyone, each, every and nobody take singular verbs: Everyone has a phone.",
      "Data is common in everyday English; data are traditional in academic writing. Be consistent.",
    ],
    examples: [
      { right: "The number of cars has doubled.", wrong: "The number of cars have doubled." },
      { right: "Research suggests that sleep is vital.", wrong: "Researches suggest that sleep is vital.", note: "'research' is uncountable." },
    ],
    quiz: [
      { q: "The percentage of households with internet ___ risen.", options: ["have", "has", "are"], answer: 1, why: "Head noun: percentage (singular)." },
      { q: "Each of the countries ___ a different policy.", options: ["have", "has"], answer: 1, why: "'Each' takes a singular verb." },
      { q: "A large number of people ___ online.", options: ["shop", "shops"], answer: 0, why: "'A number of' means 'many', so plural." },
    ],
  },
  {
    slug: "modals-speculation",
    title: "Modal verbs for opinion and speculation",
    level: "C1",
    summary: "Hedge claims and speculate with may, might, could, would, must and should.",
    ieltsUse: "Task 2 arguments sound more academic when hedged; Speaking Part 3 asks you to speculate.",
    body: [
      "Hedging: This may lead to… It could be argued that… This is likely to…",
      "Recommendations: Governments should… Schools ought to…",
      "Speculating about the future: People might work from home more in future.",
      "Deduction about the past: must have, might have, can't have + past participle. They must have planned it carefully.",
    ],
    examples: [
      { right: "Banning cars from city centres could reduce pollution significantly.", note: "Hedged claim sounds more academic than 'will reduce'." },
      { right: "Ancient builders must have used ramps.", note: "Strong deduction about the past." },
    ],
    quiz: [
      { q: "Which is the most appropriately hedged claim for an essay?", options: ["This will definitely solve the problem.", "This may help to solve the problem.", "This solves the problem always."], answer: 1, why: "Hedging shows a measured, academic position." },
      { q: "The road is wet. It ___ rained last night.", options: ["must have", "should have", "can't have"], answer: 0, why: "Confident deduction about the past." },
      { q: "In my view, the government ___ invest more in rail.", options: ["should", "must have", "might have"], answer: 0, why: "Recommendation: should." },
    ],
  },
];
