// Original Academic Reading tests written for this project in the official IELTS format:
// 3 passages, 40 questions, 60 minutes. Not taken from any published IELTS paper.
import type { SeedTest } from "./types";

const TFNG = "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.";
const YNNG = "Do the following statements agree with the claims of the writer? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.";

export const readingTests: SeedTest[] = [
  {
    slug: "academic-reading-1",
    title: "Academic Reading Test 1",
    description: "Urban beekeeping, the history of salt, and whether machines can read emotions.",
    difficulty: "standard",
    durationMin: 60,
    content: {
      module: "reading",
      sections: [
        {
          title: "The Rooftop Hive Debate",
          paragraphs: [
            { label: "A", text: "In the past two decades, rooftops in cities such as London, Paris and New York have become home to tens of thousands of honeybee hives. What began as a small hobby among a few enthusiasts has grown into a movement, encouraged by restaurants that advertise 'rooftop honey' and by companies that install hives on office buildings as a sign of their environmental commitment. London alone was estimated to have more than 7,000 registered colonies by 2020, roughly double the number recorded ten years earlier." },
            { label: "B", text: "The appeal is easy to understand. Many people became aware of bee decline after widespread reports of colony collapse in the United States in 2006, when beekeepers found that adult worker bees had abandoned their hives. Keeping bees in the city seemed a practical way for ordinary citizens to help. Cities also offer surprising advantages for bees: parks, gardens and street trees provide a variety of flowers across a long season, and urban areas are generally sprayed with fewer agricultural pesticides than intensively farmed countryside." },
            { label: "C", text: "However, some ecologists now argue that the boom may be doing more harm than good. Their concern is not the honeybee itself but its wild relatives. Britain has around 270 species of bee, of which only one is the domesticated honeybee; the rest are bumblebees and solitary bees, many of which nest in the ground or in hollow stems. A single honeybee colony may contain 50,000 workers in summer, and these workers compete with wild bees for the same nectar and pollen. One study of London concluded that in parts of the city the number of hives had risen beyond what local flowers could support." },
            { label: "D", text: "Disease is a second worry. Honeybees can carry viruses, such as deformed wing virus, which have also been detected in wild bumblebees living near apiaries. Researchers have not yet established how often these viruses pass from one species to the other, but densely packed hives are thought to increase the risk." },
            { label: "E", text: "Supporters of urban beekeeping respond that the problem lies in poor planning rather than in beekeeping itself. They point out that many beekeepers complete training courses and that hives in moderate numbers are unlikely to cause damage. Several conservation organisations now recommend a different approach for people who simply want to help pollinators: rather than adding more hives, they should plant nectar-rich flowers, leave patches of lawn uncut, and provide nesting places such as 'bee hotels' for solitary species." },
            { label: "F", text: "Some cities have begun to act. In Paris, where the number of hives grew rapidly after 2010, officials have stopped encouraging new installations on public buildings. In Toronto, a guide published in 2017 asked residents to think about wild bees first. The aim, as one ecologist put it, is not to ban beekeeping but to treat it 'more like keeping livestock than saving wildlife'." },
          ],
          groups: [
            {
              instructions: `Questions 1–6. ${TFNG}`,
              questions: [
                { n: 1, type: "tfng", prompt: "The number of registered bee colonies in London roughly doubled in the ten years before 2020.", answer: ["TRUE"], skill: "detail", explanation: "Paragraph A: more than 7,000 colonies by 2020, 'roughly double the number recorded ten years earlier'." },
                { n: 2, type: "tfng", prompt: "Restaurants were the first organisations to place hives on city buildings.", answer: ["NOT GIVEN"], skill: "inference", explanation: "Paragraph A says restaurants advertise rooftop honey, but nothing says who placed hives first." },
                { n: 3, type: "tfng", prompt: "The colony collapse reported in 2006 involved worker bees leaving their hives.", answer: ["TRUE"], skill: "vocabulary", explanation: "Paragraph B: 'adult worker bees had abandoned their hives' (abandoned = left)." },
                { n: 4, type: "tfng", prompt: "Urban areas are usually treated with more pesticides than farmland.", answer: ["FALSE"], skill: "detail", explanation: "Paragraph B: urban areas are sprayed with fewer agricultural pesticides than farmed countryside." },
                { n: 5, type: "tfng", prompt: "Britain has more than 300 species of bee.", answer: ["FALSE"], skill: "detail", explanation: "Paragraph C: 'around 270 species'." },
                { n: 6, type: "tfng", prompt: "Scientists have shown that honeybees frequently pass deformed wing virus to bumblebees.", answer: ["FALSE"], skill: "inference", explanation: "Paragraph D: researchers 'have not yet established how often' the viruses pass between species." },
              ],
            },
            {
              instructions: "Questions 7–13. Complete the notes below. Choose ONE WORD AND/OR A NUMBER from the passage for each answer.",
              wordLimit: "ONE WORD AND/OR A NUMBER",
              questions: [
                { n: 7, type: "gap", prompt: "Advice for helping pollinators: plant flowers that are rich in ______", answer: ["nectar"], skill: "detail", explanation: "Paragraph E: 'plant nectar-rich flowers'." },
                { n: 8, type: "gap", prompt: "Leave some patches of ______ uncut", answer: ["lawn"], skill: "detail", explanation: "Paragraph E: 'leave patches of lawn uncut'." },
                { n: 9, type: "gap", prompt: "Provide nesting places such as bee ______ for solitary species", answer: ["hotels"], skill: "detail", explanation: "Paragraph E: 'bee hotels'." },
                { n: 10, type: "gap", prompt: "Paris: officials no longer encourage new hives on ______ buildings", answer: ["public"], skill: "vocabulary", explanation: "Paragraph F: 'stopped encouraging new installations on public buildings'." },
                { n: 11, type: "gap", prompt: "Toronto: a guide was published in ______", answer: ["2017"], skill: "detail", explanation: "Paragraph F: 'a guide published in 2017'." },
                { n: 12, type: "gap", prompt: "The guide asked residents to consider ______ bees first", answer: ["wild"], skill: "vocabulary", explanation: "Paragraph F: 'think about wild bees first'." },
                { n: 13, type: "gap", prompt: "One ecologist said beekeeping should be treated more like keeping ______", answer: ["livestock"], skill: "detail", explanation: "Paragraph F: 'more like keeping livestock than saving wildlife'." },
              ],
            },
          ],
        },
        {
          title: "Salt: The Mineral That Built Roads",
          paragraphs: [
            { label: "A", text: "Today salt is so cheap that it is hard to imagine it was once one of the most valuable goods in the world. Yet for most of human history, salt was essential not only for flavour but for survival. Before refrigeration, it was the main way to preserve meat and fish through the winter, and herders needed it for their animals. Communities that lacked a local supply had to obtain it through trade, often over great distances." },
            { label: "B", text: "The methods of obtaining salt depended on geography. Along warm coastlines, sea water was let into shallow pans and left to evaporate in the sun, a technique still used in parts of France and India. Inland, people boiled water from salt springs over wood fires, which required huge quantities of fuel. Where ancient seas had dried up, salt could be cut from underground deposits as solid rock; the mines of Wieliczka in Poland were worked for more than seven hundred years." },
            { label: "C", text: "Because of its value, salt was taxed heavily by governments. In China, the state took control of salt production more than two thousand years ago, and the monopoly provided a large share of imperial income for centuries. In France, the gabelle, a salt tax, forced households to buy a fixed minimum amount at prices set by the state, and its unfairness is often listed among the grievances that led to the Revolution of 1789." },
            { label: "D", text: "Salt also created routes that later carried other goods. Across the Sahara, camel caravans carried slabs of rock salt south from desert mines to markets in West Africa, where it was exchanged for gold, among other goods. In Europe, the Via Salaria, one of the oldest roads in Italy, took its name from the salt that was transported along it to Rome. Towns grew up at points where salt was produced or traded, and many still carry the evidence in their names: English place names ending in '-wich', such as Northwich and Nantwich, often mark former salt-producing centres." },
            { label: "E", text: "The idea that Roman soldiers were paid in salt, often linked to the origin of the word 'salary', is widely repeated but poorly supported. Historians note that the Latin word salarium did refer to a payment, but there is no reliable ancient evidence that soldiers ever received their wages in salt itself. The word may instead have referred to an allowance for buying salt, or its origin may be unrelated." },
            { label: "F", text: "Salt's importance declined in the twentieth century, as industrial production made it plentiful and refrigeration reduced the need for preservation. Ironically, health authorities now urge people to eat less of it, since most diets contain far more than the body requires. Yet the historical influence of salt remains visible in maps, in language and in the economic histories of states that once depended on it." },
          ],
          groups: [
            {
              instructions: "Questions 14–19. The passage has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.",
              choices: [
                { label: "i", text: "Ways of producing salt in different environments" },
                { label: "ii", text: "Salt as a source of government income" },
                { label: "iii", text: "Why salt once mattered so much" },
                { label: "iv", text: "A popular story that lacks evidence" },
                { label: "v", text: "Routes and towns shaped by the salt trade" },
                { label: "vi", text: "From precious resource to health concern" },
                { label: "vii", text: "The invention of refrigeration" },
                { label: "viii", text: "Salt in religious ceremonies" },
                { label: "ix", text: "Wars between salt-producing nations" },
              ],
              questions: [
                { n: 14, type: "matching", prompt: "Paragraph A", answer: ["iii"], skill: "main-idea", explanation: "A explains salt's value for preservation and survival." },
                { n: 15, type: "matching", prompt: "Paragraph B", answer: ["i"], skill: "main-idea", explanation: "B describes evaporation, boiling and mining, which depend on geography." },
                { n: 16, type: "matching", prompt: "Paragraph C", answer: ["ii"], skill: "main-idea", explanation: "C covers the Chinese monopoly and the French gabelle: taxes and state income." },
                { n: 17, type: "matching", prompt: "Paragraph D", answer: ["v"], skill: "main-idea", explanation: "D covers Saharan caravans, the Via Salaria and '-wich' towns." },
                { n: 18, type: "matching", prompt: "Paragraph E", answer: ["iv"], skill: "main-idea", explanation: "E says the salt-wages story is 'widely repeated but poorly supported'." },
                { n: 19, type: "matching", prompt: "Paragraph F", answer: ["vi"], skill: "main-idea", explanation: "F: salt became plentiful and authorities now urge people to eat less." },
              ],
            },
            {
              instructions: "Questions 20–23. Choose the correct letter, A, B, C or D.",
              questions: [
                { n: 20, type: "mcq", prompt: "According to paragraph A, communities without their own salt", options: ["preserved food in other ways.", "relied on trade to get it.", "stopped keeping animals.", "moved closer to the coast."], answer: ["B"], skill: "detail", explanation: "Paragraph A: they 'had to obtain it through trade'." },
                { n: 21, type: "mcq", prompt: "Boiling water from salt springs had the disadvantage that it", options: ["produced lower-quality salt.", "could only be done in summer.", "used a great deal of fuel.", "was controlled by the state."], answer: ["C"], skill: "vocabulary", explanation: "Paragraph B: it 'required huge quantities of fuel'." },
                { n: 22, type: "mcq", prompt: "The gabelle in France required households to", options: ["produce their own salt.", "buy at least a certain quantity of salt.", "sell their salt to the state.", "pay tax only on imported salt."], answer: ["B"], skill: "vocabulary", explanation: "Paragraph C: 'buy a fixed minimum amount' = at least a certain quantity." },
                { n: 23, type: "mcq", prompt: "What does the writer say about the word 'salary'?", options: ["It comes from wages paid to soldiers in salt.", "Its link to payments in salt is doubtful.", "It was first used in France.", "It referred only to military pay."], answer: ["B"], skill: "inference", explanation: "Paragraph E: 'no reliable ancient evidence' for wages in salt." },
              ],
            },
            {
              instructions: "Questions 24–26. Complete the sentences below. Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.",
              wordLimit: "NO MORE THAN TWO WORDS AND/OR A NUMBER",
              questions: [
                { n: 24, type: "gap", prompt: "On the Saharan routes, rock salt was exchanged for ______, among other goods.", answer: ["gold"], skill: "detail", explanation: "Paragraph D: 'exchanged for gold, among other goods'." },
                { n: 25, type: "gap", prompt: "The Via Salaria is one of the oldest ______ in Italy.", answer: ["roads"], skill: "detail", explanation: "Paragraph D: 'one of the oldest roads in Italy'." },
                { n: 26, type: "gap", prompt: "The salt mines of Wieliczka were worked for more than ______ years.", answer: ["seven hundred", "700"], skill: "detail", explanation: "Paragraph B: 'more than seven hundred years'." },
              ],
            },
          ],
        },
        {
          title: "Can Machines Read How We Feel?",
          paragraphs: [
            { label: "A", text: "A growing number of companies claim that software can recognise human emotions. By analysing faces in video, the pitch of a voice or the words a person types, these systems promise to tell whether a customer is frustrated, a student is bored or a job applicant is nervous. The market for so-called 'emotion AI' has attracted significant investment, and the technology has already been tested in call centres, classrooms and recruitment." },
            { label: "B", text: "Much of this work rests on a theory associated with the psychologist Paul Ekman, who argued in the 1960s and 1970s that a small number of basic emotions, such as happiness, anger and fear, are expressed by the face in similar ways across all cultures. If that is true, a machine trained on enough photographs should be able to detect emotions from facial movements alone." },
            { label: "C", text: "The difficulty is that the evidence for this assumption is weaker than many developers suggest. In 2019 a team of psychologists led by Lisa Feldman Barrett reviewed more than a thousand studies and concluded that people do sometimes scowl when angry, but far less often than the theory predicts, and they also scowl when concentrating or when they are confused. In other words, a facial movement is not a reliable fingerprint of an inner state. Context, such as who someone is with, what has just happened and their culture, matters a great deal." },
            { label: "D", text: "In my view, this does not mean that the technology is useless. Systems that measure something narrow and clearly defined, such as whether a driver's eyes are closing, can be valuable precisely because they make no claim about the driver's feelings. The problem arises when a measurement of movement is presented as a measurement of emotion. A smile detected by a camera is just that: a smile. To label it 'happiness' is an interpretation, and one that may be wrong." },
            { label: "E", text: "The consequences of such errors are not evenly shared. Some studies have reported that commercial systems assigned more negative emotions to the faces of Black men than to those of white men displaying similar expressions. When such software is used to screen job applicants or to monitor students, a mistaken reading can affect a person's opportunities, often without them knowing that any assessment took place." },
            { label: "F", text: "Regulators have begun to respond. The European Union's AI Act, adopted in 2024, bans the use of emotion recognition in workplaces and schools, with exceptions for medical and safety purposes. Critics in the industry argue that this is too broad and will slow innovation. I am not persuaded by that argument. It is surely reasonable to require that a technology be shown to work before it is used to make decisions about people's lives. Researchers who believe emotion AI can be made reliable should welcome the chance to prove it." },
          ],
          groups: [
            {
              instructions: `Questions 27–31. ${YNNG}`,
              questions: [
                { n: 27, type: "ynng", prompt: "Emotion AI has already been tried in more than one kind of setting.", answer: ["YES"], skill: "detail", explanation: "Paragraph A: tested in call centres, classrooms and recruitment." },
                { n: 28, type: "ynng", prompt: "Recent research has confirmed that Ekman's theory is correct.", answer: ["NO"], skill: "inference", explanation: "Paragraph C: the evidence is 'weaker than many developers suggest'." },
                { n: 29, type: "ynng", prompt: "Systems that detect whether a driver's eyes are closing can be useful.", answer: ["YES"], skill: "inference", explanation: "Paragraph D: such systems 'can be valuable'." },
                { n: 30, type: "ynng", prompt: "Most companies that sell emotion AI are aware of the weaknesses in the research.", answer: ["NOT GIVEN"], skill: "inference", explanation: "The writer never says what companies know about the research." },
                { n: 31, type: "ynng", prompt: "The EU's ban on emotion recognition goes too far.", answer: ["NO"], skill: "inference", explanation: "Paragraph F: critics say it is too broad, but the writer is 'not persuaded'." },
              ],
            },
            {
              instructions: "Questions 32–35. Choose the correct letter, A, B, C or D.",
              questions: [
                { n: 32, type: "mcq", prompt: "Barrett's review found that people", options: ["never scowl when they are angry.", "scowl for several different reasons.", "scowl more often in some cultures.", "cannot recognise anger in others."], answer: ["B"], skill: "detail", explanation: "Paragraph C: people scowl when angry, concentrating or confused." },
                { n: 33, type: "mcq", prompt: "In paragraph D, the writer mainly objects to", options: ["cameras that record people smiling.", "the use of technology in vehicles.", "treating a physical movement as proof of a feeling.", "systems that measure narrow behaviours."], answer: ["C"], skill: "main-idea", explanation: "Paragraph D: 'The problem arises when a measurement of movement is presented as a measurement of emotion.'" },
                { n: 34, type: "mcq", prompt: "According to paragraph E, a person affected by a wrong reading", options: ["can usually appeal against the result.", "may not know they were assessed.", "is most often a student.", "is normally offered compensation."], answer: ["B"], skill: "vocabulary", explanation: "Paragraph E: 'often without them knowing that any assessment took place'." },
                { n: 35, type: "mcq", prompt: "Under the EU AI Act, emotion recognition may be used in schools when", options: ["it serves medical or safety purposes.", "students give their consent.", "teachers request it.", "it has been independently tested."], answer: ["A"], skill: "detail", explanation: "Paragraph F: 'with exceptions for medical and safety purposes'." },
              ],
            },
            {
              instructions: "Questions 36–40. Complete each sentence with the correct ending, A–G.",
              choices: [
                { label: "A", text: "are shown by the face in similar ways in every culture." },
                { label: "B", text: "is not a dependable sign of what someone feels." },
                { label: "C", text: "is an interpretation that could be mistaken." },
                { label: "D", text: "gave more negative readings for some groups of people." },
                { label: "E", text: "should be willing to demonstrate that it works." },
                { label: "F", text: "has already been banned in every workplace." },
                { label: "G", text: "depend entirely on the words people type." },
              ],
              questions: [
                { n: 36, type: "matching", prompt: "Ekman argued that basic emotions", answer: ["A"], skill: "vocabulary", explanation: "Paragraph B: 'expressed by the face in similar ways across all cultures'." },
                { n: 37, type: "matching", prompt: "Barrett's team concluded that a facial movement", answer: ["B"], skill: "vocabulary", explanation: "Paragraph C: 'not a reliable fingerprint of an inner state'." },
                { n: 38, type: "matching", prompt: "According to the writer, calling a detected smile 'happiness'", answer: ["C"], skill: "inference", explanation: "Paragraph D: 'an interpretation, and one that may be wrong'." },
                { n: 39, type: "matching", prompt: "Some studies found that commercial systems", answer: ["D"], skill: "detail", explanation: "Paragraph E: more negative emotions assigned to Black men's faces." },
                { n: 40, type: "matching", prompt: "The writer thinks researchers who trust emotion AI", answer: ["E"], skill: "inference", explanation: "Paragraph F: they 'should welcome the chance to prove it'." },
              ],
            },
          ],
        },
      ],
    },
  },
];
