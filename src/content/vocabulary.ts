// IELTS topic vocabulary, written for this project. Levels follow CEFR (B2, C1).
// The dictionary page also looks up any other word through the free Dictionary API.
export interface SeedWord {
  word: string;
  pos: string;
  definition: string;
  example: string;
  topic: string;
  level: "B2" | "C1";
  synonyms: string[];
}

const w = (topic: string, level: "B2" | "C1", word: string, pos: string, definition: string, example: string, synonyms: string[] = []): SeedWord => ({
  word, pos, definition, example, topic, level, synonyms,
});

export const vocabulary: SeedWord[] = [
  // Environment
  w("Environment", "B2", "emissions", "noun", "Gases or other substances sent into the air.", "Cities must cut carbon emissions from traffic.", ["discharge", "pollution"]),
  w("Environment", "B2", "renewable", "adjective", "Able to be replaced naturally, so it does not run out.", "Renewable energy now supplies a third of the country's power.", ["sustainable"]),
  w("Environment", "C1", "biodiversity", "noun", "The variety of plants and animals in a particular place.", "Deforestation is a major threat to biodiversity.", ["variety of life"]),
  w("Environment", "C1", "deplete", "verb", "To reduce something until little or none is left.", "Overfishing has depleted stocks of cod.", ["exhaust", "use up"]),
  w("Environment", "B2", "habitat", "noun", "The natural home of an animal or plant.", "Wetlands provide a habitat for many birds.", ["environment"]),
  w("Environment", "C1", "mitigate", "verb", "To make something harmful less severe.", "Planting trees can mitigate the effects of urban heat.", ["reduce", "ease", "alleviate"]),
  w("Environment", "B2", "conservation", "noun", "The protection of nature and natural resources.", "Conservation projects have saved several species.", ["preservation", "protection"]),
  w("Environment", "C1", "irreversible", "adjective", "Impossible to change back to a previous state.", "Some damage to coral reefs may be irreversible.", ["permanent"]),
  w("Environment", "B2", "landfill", "noun", "A place where waste is buried in the ground.", "Most plastic packaging still ends up in landfill.", ["rubbish dump"]),

  // Education
  w("Education", "B2", "curriculum", "noun", "The subjects that are taught in a school or course.", "Coding has been added to the primary school curriculum.", ["syllabus"]),
  w("Education", "C1", "rote learning", "noun", "Learning by repeating something until it is memorised, without understanding it.", "Critics say exams encourage rote learning rather than thinking.", ["memorisation"]),
  w("Education", "B2", "tuition fees", "noun", "Money paid for being taught, especially at university.", "Tuition fees have risen sharply over the last decade.", ["course fees"]),
  w("Education", "C1", "vocational", "adjective", "Relating to the skills needed for a particular job.", "Vocational courses prepare students for trades such as plumbing.", ["practical", "job-related"]),
  w("Education", "B2", "literacy", "noun", "The ability to read and write.", "Adult literacy rates have improved in rural areas.", []),
  w("Education", "C1", "holistic", "adjective", "Dealing with the whole of something, not only its parts.", "A holistic education develops social as well as academic skills.", ["comprehensive", "all-round"]),
  w("Education", "B2", "discipline", "noun", "1. Training people to obey rules. 2. A subject of study.", "Classroom discipline is harder to maintain in large classes.", ["order", "field"]),
  w("Education", "C1", "cognitive", "adjective", "Connected with thinking and mental processes.", "Learning a second language may improve cognitive skills.", ["mental", "intellectual"]),

  // Technology
  w("Technology", "B2", "innovation", "noun", "A new idea, method or product.", "Technological innovation has transformed banking.", ["invention", "advance"]),
  w("Technology", "C1", "obsolete", "adjective", "No longer used because something newer exists.", "Many skills become obsolete as automation spreads.", ["outdated", "out of date"]),
  w("Technology", "B2", "automation", "noun", "The use of machines to do work that people used to do.", "Automation has reduced the number of factory jobs.", ["mechanisation"]),
  w("Technology", "C1", "surveillance", "noun", "Careful watching of people, often by governments or companies.", "Facial recognition raises concerns about mass surveillance.", ["monitoring"]),
  w("Technology", "B2", "device", "noun", "A piece of equipment made for a particular purpose.", "Most teenagers own at least one mobile device.", ["gadget", "appliance"]),
  w("Technology", "C1", "breakthrough", "noun", "An important new discovery or development.", "The vaccine was a major scientific breakthrough.", ["advance", "discovery"]),
  w("Technology", "C1", "cyberbullying", "noun", "Bullying someone using the internet or phones.", "Schools now teach pupils how to report cyberbullying.", []),
  w("Technology", "B2", "user-friendly", "adjective", "Easy for people to use or understand.", "The new app is far more user-friendly.", ["intuitive"]),

  // Health
  w("Health", "B2", "sedentary", "adjective", "Involving a lot of sitting and little exercise.", "A sedentary lifestyle increases the risk of heart disease.", ["inactive"]),
  w("Health", "C1", "obesity", "noun", "The condition of being extremely overweight.", "Childhood obesity has doubled in some countries.", []),
  w("Health", "B2", "well-being", "noun", "The state of feeling healthy and happy.", "Regular exercise improves mental well-being.", ["welfare", "health"]),
  w("Health", "C1", "preventive", "adjective", "Intended to stop something bad, such as illness, from happening.", "Governments should spend more on preventive healthcare.", ["preventative"]),
  w("Health", "B2", "life expectancy", "noun", "The number of years a person is expected to live.", "Life expectancy has risen thanks to better sanitation.", ["lifespan"]),
  w("Health", "C1", "epidemic", "noun", "A disease, or a problem, that spreads quickly and affects many people.", "Some doctors describe loneliness as an epidemic.", ["outbreak"]),
  w("Health", "B2", "nutritious", "adjective", "Containing the substances the body needs to be healthy.", "Schools should provide nutritious meals.", ["healthy", "wholesome"]),

  // Work and economy
  w("Work and economy", "B2", "unemployment", "noun", "The state of not having a job; the number of people without jobs.", "Youth unemployment remains high in the region.", ["joblessness"]),
  w("Work and economy", "C1", "remuneration", "noun", "Payment for work done.", "Remuneration in the public sector is often lower.", ["pay", "salary"]),
  w("Work and economy", "B2", "flexible working", "noun", "An arrangement that lets employees choose when or where they work.", "Flexible working helps parents balance family and career.", ["remote work"]),
  w("Work and economy", "C1", "productivity", "noun", "The rate at which work is done or goods are produced.", "Shorter working weeks may increase productivity.", ["efficiency", "output"]),
  w("Work and economy", "B2", "income", "noun", "Money received regularly from work or investments.", "Households on a low income spend more on food proportionally.", ["earnings"]),
  w("Work and economy", "C1", "entrepreneur", "noun", "A person who starts a business, often taking financial risks.", "Young entrepreneurs need access to affordable loans.", ["business founder"]),
  w("Work and economy", "C1", "inequality", "noun", "An unfair situation in which some people have more than others.", "Income inequality has widened since the 1980s.", ["disparity", "gap"]),

  // Society
  w("Society", "B2", "urbanisation", "noun", "The movement of people from the countryside to cities.", "Rapid urbanisation puts pressure on housing.", ["urban growth"]),
  w("Society", "C1", "affordable housing", "noun", "Homes that people on average or low incomes can pay for.", "There is a shortage of affordable housing in the capital.", []),
  w("Society", "B2", "community", "noun", "The people living in one area, or a group with shared interests.", "Local libraries bring the community together.", ["neighbourhood"]),
  w("Society", "C1", "marginalised", "adjective", "Treated as unimportant and pushed to the edge of society.", "Policies should support marginalised groups.", ["excluded", "disadvantaged"]),
  w("Society", "C1", "globalisation", "noun", "The process by which economies and cultures around the world become connected.", "Globalisation has made foreign products cheaper.", []),
  w("Society", "B2", "generation gap", "noun", "Differences in values and behaviour between young and older people.", "Technology has widened the generation gap.", []),
  w("Society", "C1", "cohesion", "noun", "The state of people in a group being united.", "Shared public spaces strengthen social cohesion.", ["unity", "solidarity"]),

  // Crime and government
  w("Government and law", "B2", "legislation", "noun", "Laws, or the process of making laws.", "New legislation bans single-use plastic bags.", ["law", "regulation"]),
  w("Government and law", "C1", "deterrent", "noun", "Something that makes people decide not to do something.", "Some argue that long sentences are not an effective deterrent.", ["disincentive"]),
  w("Government and law", "C1", "rehabilitation", "noun", "Helping someone return to a normal life, for example after prison.", "Education in prisons supports rehabilitation.", ["reform"]),
  w("Government and law", "B2", "subsidy", "noun", "Money that a government pays to reduce the cost of something.", "Public transport subsidies keep fares low.", ["grant", "funding"]),
  w("Government and law", "C1", "enforce", "verb", "To make people obey a law or rule.", "Speed limits are difficult to enforce on rural roads.", ["impose", "apply"]),

  // Linking and academic language
  w("Linking words", "B2", "nevertheless", "adverb", "Despite what has just been said.", "The plan is expensive. Nevertheless, it is worth funding.", ["however", "even so"]),
  w("Linking words", "B2", "consequently", "adverb", "As a result.", "Fares rose; consequently, fewer people used the bus.", ["therefore", "as a result"]),
  w("Linking words", "C1", "whereas", "conjunction", "Used to compare two facts and show they are different.", "Rural schools have small classes, whereas urban schools are crowded.", ["while"]),
  w("Linking words", "C1", "notwithstanding", "preposition", "Despite.", "Notwithstanding the cost, the project went ahead.", ["despite", "in spite of"]),
  w("Linking words", "B2", "furthermore", "adverb", "In addition; used to add another point.", "Cycling is cheap. Furthermore, it improves fitness.", ["moreover", "in addition"]),
  w("Linking words", "C1", "to a large extent", "phrase", "Mostly; in most ways.", "I agree with this view to a large extent.", ["largely"]),
  w("Linking words", "B2", "on the other hand", "phrase", "Used to introduce a contrasting point.", "Online courses are flexible. On the other hand, they can feel isolating.", ["conversely"]),

  // Describing data (Writing Task 1)
  w("Describing data", "B2", "fluctuate", "verb", "To rise and fall irregularly.", "Sales fluctuated between 200 and 300 units.", ["vary", "go up and down"]),
  w("Describing data", "B2", "plummet", "verb", "To fall very quickly and suddenly.", "Visitor numbers plummeted in 2020.", ["plunge", "drop sharply"]),
  w("Describing data", "B2", "peak", "verb / noun", "To reach the highest point; the highest point.", "Usage peaked at 480,000 in 2015.", ["reach a high"]),
  w("Describing data", "C1", "plateau", "verb / noun", "To stay at the same level after a period of change.", "Growth plateaued after 2010.", ["level off", "stabilise"]),
  w("Describing data", "B2", "proportion", "noun", "A part of a total, often a percentage.", "A higher proportion of young people used social media.", ["share", "percentage"]),
  w("Describing data", "C1", "marginally", "adverb", "By a very small amount.", "The figure was marginally higher in the West.", ["slightly"]),
  w("Describing data", "B2", "respectively", "adverb", "In the order just mentioned.", "The figures for 2005 and 2025 were 42% and 93% respectively.", []),
  w("Describing data", "C1", "account for", "phrasal verb", "To form a particular amount or part of something.", "Television accounted for the largest share of leisure time.", ["make up", "represent"]),
];
