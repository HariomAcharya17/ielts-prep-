// Original Writing and Speaking tests in the official IELTS format. Task 1 data is
// invented for practice and describes no real place.
import type { SeedTest } from "./types";

const TASK1 = "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.";
const TASK2_TAIL = "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.";

export const writingTests: SeedTest[] = [
  {
    slug: "academic-writing-1",
    title: "Academic Writing Test 1",
    description: "Task 1: household internet access (bar chart). Task 2: who should pay for university.",
    difficulty: "standard",
    durationMin: 60,
    content: {
      module: "writing",
      tasks: [
        {
          task: 1,
          minutes: 20,
          minWords: 150,
          prompt: `The bar chart below shows the percentage of households with home internet access in four regions in 2005, 2015 and 2025. ${TASK1}`,
          chart: {
            kind: "bar",
            title: "Households with home internet access (%)",
            unit: "%",
            labels: ["North", "South", "East", "West"],
            series: [
              { name: "2005", values: [42, 18, 30, 55] },
              { name: "2015", values: [71, 46, 52, 78] },
              { name: "2025", values: [93, 81, 74, 95] },
            ],
          },
        },
        {
          task: 2,
          minutes: 40,
          minWords: 250,
          prompt: `Some people believe that university education should be free for all students, while others think students should pay for their own studies. Discuss both views and give your own opinion. ${TASK2_TAIL}`,
        },
      ],
    },
  },
  {
    slug: "academic-writing-2",
    title: "Academic Writing Test 2",
    description: "Task 1: visitors to three attractions (line graph). Task 2: car use in cities.",
    difficulty: "standard",
    durationMin: 60,
    content: {
      module: "writing",
      tasks: [
        {
          task: 1,
          minutes: 20,
          minWords: 150,
          prompt: `The line graph below shows the number of visitors to three attractions in a city between 2000 and 2020. ${TASK1}`,
          chart: {
            kind: "line",
            title: "Annual visitors (thousands)",
            unit: "thousand",
            labels: ["2000", "2005", "2010", "2015", "2020"],
            series: [
              { name: "Science museum", values: [320, 350, 410, 480, 260] },
              { name: "Botanical garden", values: [150, 210, 240, 300, 340] },
              { name: "Castle", values: [400, 380, 330, 310, 180] },
            ],
          },
        },
        {
          task: 2,
          minutes: 40,
          minWords: 250,
          prompt: `In many cities, the number of private cars is increasing every year. What problems does this cause, and what measures could be taken to solve them? ${TASK2_TAIL}`,
        },
      ],
    },
  },
  {
    slug: "academic-writing-3",
    title: "Academic Writing Test 3",
    description: "Task 1: weekly hours spent on activities by age (table). Task 2: has technology made life more complicated?",
    difficulty: "hard",
    durationMin: 60,
    content: {
      module: "writing",
      tasks: [
        {
          task: 1,
          minutes: 20,
          minWords: 150,
          prompt: `The table below shows the average number of hours per week that people in three age groups spent on four activities in one country. ${TASK1}`,
          chart: {
            kind: "table",
            title: "Average hours per week",
            unit: "hours",
            labels: ["Using social media", "Exercise", "Reading books", "Watching television"],
            series: [
              { name: "16–24", values: [21, 5, 2, 7] },
              { name: "25–44", values: [12, 4, 3, 11] },
              { name: "45–64", values: [6, 3, 5, 18] },
            ],
          },
        },
        {
          task: 2,
          minutes: 40,
          minWords: 250,
          prompt: `Some people think that modern technology has made our lives more complicated rather than easier. To what extent do you agree or disagree? ${TASK2_TAIL}`,
        },
      ],
    },
  },
];

export const speakingTests: SeedTest[] = [
  {
    slug: "speaking-1",
    title: "Speaking Test 1",
    description: "Hometown and daily routine; describe a skill you learned; learning and education.",
    difficulty: "standard",
    durationMin: 14,
    content: {
      module: "speaking",
      parts: [
        {
          part: 1,
          title: "Introduction and interview",
          questions: [
            "Let's talk about where you live. Do you live in a house or an apartment?",
            "What do you like most about your hometown?",
            "Has your hometown changed much in recent years?",
            "Now let's talk about your daily routine. What is the busiest part of your day?",
            "Do you prefer mornings or evenings? Why?",
          ],
        },
        {
          part: 2,
          title: "Long turn",
          questions: [],
          cueCard: {
            topic: "Describe a skill you learned that you found difficult at first.",
            points: ["what the skill was", "when and how you learned it", "why it was difficult", "and explain how you feel about this skill now."],
            prepSeconds: 60,
            talkSeconds: 120,
          },
        },
        {
          part: 3,
          title: "Discussion",
          questions: [
            "What skills do you think young people should learn at school?",
            "Is it better to learn a skill from a teacher or by yourself, for example from videos?",
            "Why do some adults stop learning new things?",
            "How might the skills people need for work change in the future?",
          ],
        },
      ],
    },
  },
  {
    slug: "speaking-2",
    title: "Speaking Test 2",
    description: "Weather and music; describe a memorable journey; transport and travel.",
    difficulty: "standard",
    durationMin: 14,
    content: {
      module: "speaking",
      parts: [
        {
          part: 1,
          title: "Introduction and interview",
          questions: [
            "Let's talk about the weather. What kind of weather do you like best?",
            "Does the weather ever affect your mood?",
            "Now let's talk about music. What kind of music do you usually listen to?",
            "Did you learn to play a musical instrument as a child?",
            "Is music an important part of celebrations in your country?",
          ],
        },
        {
          part: 2,
          title: "Long turn",
          questions: [],
          cueCard: {
            topic: "Describe a journey you remember well.",
            points: ["where you went", "how you travelled", "who you were with", "and explain why you remember this journey."],
            prepSeconds: 60,
            talkSeconds: 120,
          },
        },
        {
          part: 3,
          title: "Discussion",
          questions: [
            "Why do people enjoy travelling to other countries?",
            "What are the advantages and disadvantages of tourism for local communities?",
            "Should governments invest more in public transport or in roads?",
            "Do you think people will travel less in the future? Why or why not?",
          ],
        },
      ],
    },
  },
  {
    slug: "speaking-3",
    title: "Speaking Test 3",
    description: "Work or study and shopping; describe a person who inspired you; role models and success.",
    difficulty: "hard",
    durationMin: 14,
    content: {
      module: "speaking",
      parts: [
        {
          part: 1,
          title: "Introduction and interview",
          questions: [
            "Do you work or are you a student?",
            "What do you find most interesting about your studies or your job?",
            "Now let's talk about shopping. Do you prefer shopping online or in shops?",
            "Is there anything you have bought recently that you are pleased with?",
            "Do you think people buy too many things nowadays?",
          ],
        },
        {
          part: 2,
          title: "Long turn",
          questions: [],
          cueCard: {
            topic: "Describe a person who has inspired you.",
            points: ["who this person is", "how you know them", "what they have done", "and explain why they inspired you."],
            prepSeconds: 60,
            talkSeconds: 120,
          },
        },
        {
          part: 3,
          title: "Discussion",
          questions: [
            "What qualities make someone a good role model for young people?",
            "Are celebrities good role models? Why or why not?",
            "How do people's ideas of success differ between generations?",
            "Is it more important to be happy or to be successful in your career?",
          ],
        },
      ],
    },
  },
];
