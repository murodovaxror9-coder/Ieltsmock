import type { MockTest } from '../types'

const test = (
  id: string,
  title: string,
  passageTitle: string,
  paragraphs: string[],
  questions: { n: number; text: string; options: string[]; answer: string }[],
): MockTest => ({
  id,
  exam: 'IELTS',
  title: `IELTS Academic Reading — ${title}`,
  description: `Academic reading practice: ${passageTitle}.`,
  durationMin: 20,
  parts: [{
    id,
    title: 'Reading Passage',
    passage: {
      title: passageTitle,
      paragraphs: paragraphs.map((text, index) => ({ label: String.fromCharCode(65 + index), text })),
    },
    groups: [{
      type: 'mcq',
      heading: 'Questions 1–5',
      instruction: 'Choose the correct answer, A, B, C or D.',
      questions,
    }],
  }],
})

const tests: MockTest[] = [
  test('ielts-3', 'Test 3', 'The History of the Compass', [
    'The magnetic compass is generally believed to have originated in China, where early versions made from lodestone — a naturally magnetised mineral — were used for divination rather than travel. Diviners would place a spoon-shaped piece of lodestone on a smooth bronze plate marked with directions, observing how it settled to interpret omens.',
    'By the eleventh century, Chinese texts describe the use of magnetised needles for navigation, particularly on ships travelling long distances where landmarks were unavailable. A needle rubbed against a lodestone would retain weak magnetism and, when suspended or floated on water, would align roughly north-south.',
    'Knowledge of the compass appears to have spread westward along trade routes, reaching the Mediterranean by the late twelfth century. European sailors initially viewed the device with some suspicion, as its ability to indicate direction without visible cause led some to associate it with sorcery, though practical maritime demands quickly overcame such doubts.',
    'The compass transformed long-distance sea travel by allowing navigation in cloudy weather or open ocean, conditions under which earlier methods relying on the sun or stars were ineffective. Later refinements, including the pivoted needle housed in a protective box, made the instrument more reliable and portable, cementing its place as an essential tool of the age of exploration.',
  ], [
    { n: 1, text: 'What was the original use of lodestone in China?', options: ['Divination', 'Naval navigation', 'Mapping coastlines', 'Measuring distance'], answer: 'A' },
    { n: 2, text: 'According to the text, when were magnetised needles used for navigation?', options: ['In ancient times', 'By the eleventh century', 'Only after the twelfth century', 'During the age of exploration only'], answer: 'B' },
    { n: 3, text: 'How did early European sailors initially react to the compass?', options: ['With immediate enthusiasm', 'With indifference', 'With suspicion', 'With scientific curiosity'], answer: 'C' },
    { n: 4, text: 'What limitation of earlier navigation methods did the compass overcome?', options: ['Inability to measure speed', 'Difficulty reading maps', 'Lack of a protective box', 'Reliance on visible sun or stars'], answer: 'D' },
    { n: 5, text: 'What later refinement improved the compass?', options: ['A pivoted needle in a protective box', 'The use of bronze plates', 'Replacing the needle with lodestone', 'Removing the need for magnetism'], answer: 'A' },
  ]),
  test('ielts-4', 'Test 4', 'Coral Reef Bleaching', [
    'Coral reefs, often described as the rainforests of the sea, derive much of their colour and energy from microscopic algae living within their tissues in a mutually beneficial relationship. The coral provides shelter, while the algae supply nutrients through photosynthesis.',
    'When water temperatures rise even slightly above normal for a sustained period, this relationship breaks down. Corals expel the algae, losing both their colour and their primary food source, a process known as bleaching. Bleached coral is not immediately dead, but it is severely weakened and vulnerable to disease.',
    'Large-scale bleaching events have become more frequent as ocean temperatures have risen, with some reef systems experiencing repeated bleaching before they have had time to recover from a previous episode. Recovery, when it occurs, can take a decade or more, and repeated stress reduces the likelihood of full recovery.',
    'Researchers are exploring several approaches to help reefs survive warming oceans, including breeding coral strains that show greater heat tolerance and establishing protected zones where other stressors, such as pollution, are minimised. Scientists generally agree, however, that these measures can only buy time unless broader efforts to limit ocean warming are also successful.',
  ], [
    { n: 1, text: 'What relationship exists between coral and algae?', options: ['A purely competitive relationship', 'A mutually beneficial relationship', 'No direct relationship', 'A relationship harmful to coral'], answer: 'B' },
    { n: 2, text: 'What triggers coral bleaching?', options: ['A sudden drop in temperature', 'Increased sunlight only', 'A sustained rise in water temperature', 'Changes in water depth'], answer: 'C' },
    { n: 3, text: 'What happens to coral immediately after bleaching?', options: ['It dies instantly.', 'It regains its colour quickly.', 'It becomes more resistant to disease.', 'It becomes weakened but not immediately dead.'], answer: 'D' },
    { n: 4, text: 'What has made recovery more difficult for some reefs?', options: ['Repeated bleaching before full recovery', 'A lack of scientific interest', 'Too much protection from pollution', 'A decrease in ocean temperatures'], answer: 'A' },
    { n: 5, text: 'What do scientists generally agree about current protective measures?', options: ['They fully solve the bleaching problem.', 'They can only buy time without reducing ocean warming.', 'They are unnecessary for reef survival.', 'They work faster than natural recovery.'], answer: 'B' },
  ]),
  test('ielts-5', 'Test 5', 'Street Markets and Local Economies', [
    'Street markets have existed in cities for centuries, providing an accessible space for small traders to sell goods without the overhead costs associated with a permanent shop. For many sellers, a market stall represents the first step into running an independent business.',
    'Economists studying informal trade note that markets often serve communities that formal retail overlooks, offering lower prices and goods suited to local tastes. In some cities, markets specialising in specific goods, such as textiles or spare parts, have become informal hubs of expertise, where buyers can compare multiple vendors in one location.',
    'Markets also face growing pressure from urban redevelopment, as city authorities sometimes view informal trading as incompatible with modernisation plans. Relocation to purpose-built facilities, while intended to improve conditions, has in some cases reduced footfall, since customers were accustomed to a market’s original location and informal atmosphere.',
    'Some cities have instead chosen to formalise existing markets in place, granting traders official status and improving sanitation and security without relocating them. Researchers suggest that this approach tends to preserve both the economic function of the market and the social relationships that have developed around it over time.',
  ], [
    { n: 1, text: 'What advantage do markets offer small traders?', options: ['Guaranteed government funding', 'Automatic tax exemptions', 'Lower overhead costs than a permanent shop', 'Access to online sales platforms'], answer: 'C' },
    { n: 2, text: 'What do markets often provide that formal retail does not?', options: ['Higher quality guarantees', 'Longer opening hours', 'Better parking facilities', 'Goods suited to local tastes at lower prices'], answer: 'D' },
    { n: 3, text: 'Why do city authorities sometimes oppose markets?', options: ['They view informal trading as incompatible with modernisation.', 'They believe markets are unprofitable.', 'They want to reduce tourism.', 'They require markets to pay higher taxes.'], answer: 'A' },
    { n: 4, text: 'What problem has relocation sometimes caused?', options: ['Increased prices for all goods', 'Reduced footfall due to loss of the original atmosphere', 'A shortage of available stalls', 'Longer travel times for traders only'], answer: 'B' },
    { n: 5, text: 'What approach do some cities prefer instead of relocation?', options: ['Closing markets permanently', 'Moving markets online only', 'Formalising markets in their existing location', 'Reducing the number of traders allowed'], answer: 'C' },
  ]),
  test('ielts-6', 'Test 6', 'The Psychology of Procrastination', [
    'Procrastination is often misunderstood as simple laziness, yet psychologists who study the behaviour describe it as a more complex response to negative emotions associated with a task, such as anxiety, boredom or self-doubt. Delaying the task temporarily reduces this discomfort, which reinforces the habit of postponement.',
    'Research suggests that procrastination is more closely linked to difficulties with emotional regulation than with time management, which explains why simply scheduling tasks more carefully often fails to solve the problem for chronic procrastinators. The underlying discomfort remains unaddressed even when a calendar reminder is set.',
    'Interestingly, procrastinators frequently report being aware that delaying a task will create greater stress later, yet this awareness alone rarely changes behaviour in the moment, since the immediate relief of avoidance outweighs the abstract future cost in most people’s decision-making.',
    'Some researchers have found that self-compassion, rather than self-criticism, is associated with reduced procrastination over time. Treating a lapse with understanding rather than harsh judgment appears to reduce the negative emotions that trigger avoidance in the first place, breaking the cycle that sustains the habit.',
  ], [
    { n: 1, text: 'How do psychologists describe procrastination?', options: ['A simple form of laziness', 'A permanent personality trait', 'A result of poor intelligence', 'A response to negative emotions linked to a task'], answer: 'D' },
    { n: 2, text: 'What does research suggest procrastination is linked to?', options: ['Difficulties with emotional regulation', 'Poor time management skills alone', 'A lack of ambition', 'Low general motivation'], answer: 'A' },
    { n: 3, text: 'Why does scheduling often fail to help chronic procrastinators?', options: ['Calendars are generally inaccurate.', 'The underlying discomfort remains unaddressed.', 'Scheduling increases anxiety.', 'Procrastinators never use calendars.'], answer: 'B' },
    { n: 4, text: 'What do procrastinators often know, despite still delaying tasks?', options: ['That procrastination has no consequences', 'That deadlines can always be extended', 'That delay will create greater stress later', 'That others procrastinate more than they do'], answer: 'C' },
    { n: 5, text: 'What is associated with reduced procrastination over time?', options: ['Stricter self-discipline', 'Public accountability alone', 'Avoiding all future planning', 'Self-compassion rather than self-criticism'], answer: 'D' },
  ]),
  test('ielts-7', 'Test 7', 'The Spread of Invasive Species', [
    'An invasive species is an organism introduced, usually by human activity, into an environment where it did not naturally occur and where it causes ecological or economic harm. Not every introduced species becomes invasive; many fail to establish themselves, while others integrate without significant disruption.',
    'Invasive species often succeed because the new environment lacks the natural predators or competitors that previously controlled their population. Freed from these constraints, a species can reproduce rapidly and outcompete native organisms for resources such as food, light or nesting space.',
    'The economic cost of invasive species is substantial, encompassing damage to agriculture, infrastructure and fisheries, as well as the ongoing expense of control programmes. Some invasive plants, for example, can block waterways used for irrigation or transport, requiring regular and costly clearance.',
    'Prevention is widely considered more effective than control once a species has established itself, leading many countries to introduce strict biosecurity measures at borders. Early detection networks, often relying on reports from members of the public, have also proven valuable in identifying new invasions before populations become too large to manage.',
  ], [
    { n: 1, text: 'What defines an invasive species?', options: ['An introduced organism that causes ecological or economic harm', 'Any species that moves between countries', 'A species protected by law', 'A species that only lives in water'], answer: 'A' },
    { n: 2, text: 'Why do invasive species often succeed in new environments?', options: ['They are larger than native species.', 'They lack natural predators or competitors.', 'They require less food than natives.', 'They are introduced in greater numbers.'], answer: 'B' },
    { n: 3, text: 'What economic damage can invasive species cause?', options: ['Increased tourism revenue', 'Lower control programme costs', 'Damage to agriculture, infrastructure and fisheries', 'Reduced need for biosecurity'], answer: 'C' },
    { n: 4, text: 'What is widely considered more effective than control?', options: ['Eradication after establishment', 'Public awareness campaigns alone', 'Relocating native species', 'Prevention'], answer: 'D' },
    { n: 5, text: 'What has proven valuable in early detection?', options: ['Reports from members of the public', 'Satellite imagery alone', 'Annual government surveys only', 'International trade restrictions'], answer: 'A' },
  ]),
  test('ielts-8', 'Test 8', 'Renewable Energy Storage', [
    'As solar and wind power have become cheaper and more widespread, a new challenge has emerged: both sources are intermittent, producing electricity only when the sun shines or the wind blows. Without effective storage, excess energy generated during peak production can be wasted, while shortfalls occur when conditions are unfavourable.',
    'Large-scale batteries have become a common storage solution, capable of storing excess electricity for use within hours, which helps smooth out short-term fluctuations in supply. However, batteries remain comparatively expensive for storing electricity over longer periods, such as several days or weeks.',
    'Pumped hydroelectric storage, a much older technology, addresses this limitation by using surplus electricity to pump water uphill into a reservoir, releasing it through a turbine to generate electricity when demand rises. Although efficient, this method requires specific geography, limiting where it can be built.',
    'Researchers are also exploring alternative approaches, including converting surplus electricity into hydrogen through electrolysis, which can be stored for extended periods and later converted back into electricity or used directly as fuel. While promising, the overall efficiency of this process remains lower than that of batteries or pumped storage, and significant infrastructure investment would be required for widespread adoption.',
  ], [
    { n: 1, text: 'What challenge does the text identify with solar and wind power?', options: ['Their high construction cost', 'Their intermittent nature', 'Their limited lifespan', 'Their incompatibility with batteries'], answer: 'B' },
    { n: 2, text: 'What limitation do large-scale batteries have?', options: ['They cannot store any electricity.', 'They only work with wind power.', 'They are expensive for long-term storage.', 'They require constant sunlight.'], answer: 'C' },
    { n: 3, text: 'How does pumped hydroelectric storage work?', options: ['Water is heated to generate steam', 'Wind turbines are connected directly to reservoirs', 'Batteries are submerged in water', 'Surplus electricity pumps water uphill for later use'], answer: 'D' },
    { n: 4, text: 'What limits the use of pumped hydroelectric storage?', options: ['It requires specific geography.', 'It cannot store any excess electricity.', 'It is more expensive than hydrogen storage.', 'It only works with solar power.'], answer: 'A' },
    { n: 5, text: 'What is a current limitation of hydrogen-based storage?', options: ['It cannot be converted back into electricity.', 'Its overall efficiency remains lower than other methods.', 'It is already the cheapest option available.', 'It requires no infrastructure investment.'], answer: 'B' },
  ]),
  test('ielts-9', 'Test 9', 'The Science of Taste', [
    'Taste is often assumed to be a simple sense located entirely on the tongue, but modern research shows it to be a far more complex process involving the integration of taste, smell and texture, collectively referred to as flavour. Much of what people describe as taste is, in fact, perceived through the nose.',
    'The tongue itself can reliably detect only a limited number of basic tastes: sweet, sour, salty, bitter and umami, a savoury taste associated with proteins. Specialised receptor cells grouped into taste buds respond to chemical compounds in food, sending signals to the brain that are then combined with other sensory information.',
    'Smell contributes the majority of what is commonly experienced as flavour, which explains why food often tastes bland when a person has a blocked nose due to a cold. Aroma compounds released while chewing travel through an internal passage connecting the mouth and nasal cavity, reaching smell receptors from within.',
    'Texture and temperature further influence flavour perception, sometimes independently of chemical taste. Researchers have found that identical flavour compounds can be perceived as more or less intense depending on whether a food is crunchy or soft, warm or cold, suggesting that flavour is constructed by the brain from multiple simultaneous sensory inputs rather than received as a single, unified signal.',
  ], [
    { n: 1, text: 'What is flavour, according to the text?', options: ['A sense located only on the tongue', 'A single chemical signal', 'An integration of taste, smell and texture', 'A sense unrelated to smell'], answer: 'C' },
    { n: 2, text: 'How many basic tastes can the tongue reliably detect?', options: ['Two', 'Ten', 'Three', 'Five'], answer: 'D' },
    { n: 3, text: 'Why does food taste bland with a blocked nose?', options: ['Smell contributes most of what is experienced as flavour.', 'The tongue stops working temporarily.', 'Taste buds are destroyed by colds.', 'Temperature receptors are blocked.'], answer: 'A' },
    { n: 4, text: 'How do aroma compounds reach smell receptors while eating?', options: ['Only through the nostrils directly', 'Through an internal passage connecting mouth and nose', 'Through saliva absorption', 'Through the ears'], answer: 'B' },
    { n: 5, text: 'What do researchers suggest about flavour perception?', options: ['It depends only on chemical taste.', 'It is unaffected by temperature.', 'It is constructed from multiple sensory inputs.', 'It is identical for all foods.'], answer: 'C' },
  ]),
  test('ielts-10', 'Test 10', 'Ancient Trade Routes', [
    'The network of trade routes commonly known as the Silk Road connected East Asia with the Mediterranean world for over a thousand years, facilitating not only the exchange of silk, spices and precious metals but also ideas, technologies and religious beliefs.',
    'Rather than a single continuous road, the Silk Road consisted of multiple overlapping routes across deserts, mountains and steppes, with goods typically changing hands many times between producer and final buyer. Few merchants travelled the entire distance; instead, regional traders carried goods a portion of the way before passing them to the next network.',
    'Oasis towns along the route grew wealthy as stopping points for caravans, providing food, water and shelter in exchange for trade and taxation. Some of these towns developed into significant cultural centres, where merchants, scholars and travellers from different regions exchanged knowledge alongside goods.',
    'The decline of overland Silk Road trade is often attributed to the rise of maritime trade routes, which could transport larger volumes of goods more cheaply once seafaring technology improved sufficiently. Nevertheless, the exchange of ideas facilitated by the Silk Road left a lasting influence on art, religion and science across the regions it once connected.',
  ], [
    { n: 1, text: 'What did the Silk Road primarily facilitate, besides the exchange of goods?', options: ['Military alliances only', 'A single unified currency', 'A shared written language', 'Ideas, technologies and religious beliefs'], answer: 'D' },
    { n: 2, text: 'How is the structure of the Silk Road best described?', options: ['Multiple overlapping routes rather than one road', 'A single continuous paved road', 'A sea route only', 'A modern railway system'], answer: 'A' },
    { n: 3, text: 'How did goods typically travel along the route?', options: ['Carried by one merchant the entire distance', 'Changing hands many times between regional traders', 'Transported only by government officials', 'Sent exclusively by sea'], answer: 'B' },
    { n: 4, text: 'What role did oasis towns play?', options: ['Producing all the silk traded', 'Controlling the entire route militarily', 'Providing food, water and shelter for caravans', 'Banning foreign merchants'], answer: 'C' },
    { n: 5, text: 'What is the decline of overland Silk Road trade often attributed to?', options: ['A lack of goods to trade', 'The disappearance of oasis towns', 'A ban on international trade', 'The rise of cheaper maritime trade routes'], answer: 'D' },
  ]),
]

export default tests
