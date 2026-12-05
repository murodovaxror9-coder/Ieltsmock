import type { MockTest } from '../types'

const test = (
  id: string,
  level: 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
  title: string,
  passageTitle: string,
  paragraphs: string[],
  questions: { n: number; text: string; options: string[]; answer: string }[],
): MockTest => ({
  id,
  exam: 'CEFR',
  title: `CEFR ${level} Reading — ${title}`,
  description: `${level} daraja uchun reading mashqi: ${passageTitle}.`,
  durationMin: level === 'A2' ? 20 : level === 'B1' ? 25 : level === 'B2' ? 30 : level === 'C1' ? 35 : 40,
  level,
  parts: [{
    id,
    title: 'Reading',
    passage: { title: passageTitle, paragraphs: paragraphs.map((text, index) => ({ label: String(index + 1), text })) },
    groups: [{
      type: 'mcq',
      heading: 'Questions 1–5',
      instruction: 'Choose the correct answer, A, B, C or D.',
      questions,
    }],
  }],
})

const tests: MockTest[] = [
  test('cefr-b1-2', 'B1', 'Test 2', 'A Helpful Library', [
    'The small library in Greenford used to be quiet during the week. Many local people thought it was only a place to borrow books, so the building was empty for much of the day.',
    'The new librarian, Marta, asked residents what they needed. She started free computer lessons on Tuesday mornings and created a table where people could exchange books. A local student also began helping children with their homework after school.',
    'The library is now busier, although it has not bought many new books. Older visitors use the computers to fill in forms, while younger visitors come for the homework club. Marta says the most important change is that people now see the library as a place to learn together.',
  ], [
    { n: 1, text: 'Why was the library often empty?', options: ['People saw it only as a place for books.', 'It had no librarian.', 'It opened only at weekends.', 'The building was too small.'], answer: 'A' },
    { n: 2, text: 'What did Marta ask residents about?', options: ['Their favourite authors', 'What services they needed', 'Their travel plans', 'How to decorate the library'], answer: 'B' },
    { n: 3, text: 'Who helps children after school?', options: ['An older visitor', 'The town mayor', 'A local student', 'A computer teacher'], answer: 'C' },
    { n: 4, text: 'What do older visitors use the computers for?', options: ['Watching films', 'Playing games', 'Writing books', 'Filling in forms'], answer: 'D' },
    { n: 5, text: 'What is the main change at the library?', options: ['It is now a shared learning place.', 'It has more expensive books.', 'It has moved to a new building.', 'It closes earlier.'], answer: 'A' },
  ]),
  test('cefr-b1-3', 'B1', 'Test 3', 'The School Breakfast Club', [
    'At Brookside School, some pupils arrived tired because they had travelled a long way or had not eaten before lessons. Teachers noticed that these pupils found it harder to concentrate in the first class.',
    'The school opened a breakfast club twice a week. Volunteers serve cereal, fruit and toast before the first bell. Pupils can also read or talk quietly, and older students help to prepare the tables.',
    'After three months, teachers reported that more pupils were ready to work at the start of the day. The club is not compulsory, and families do not have to explain why their children attend. The school hopes to open it on more mornings next term.',
  ], [
    { n: 1, text: 'Why were some pupils tired?', options: ['They played sport all night.', 'They travelled far or missed breakfast.', 'They disliked their teachers.', 'They arrived too early.'], answer: 'B' },
    { n: 2, text: 'How often did the club first open?', options: ['Every morning', 'Once a month', 'Twice a week', 'Only on Fridays'], answer: 'C' },
    { n: 3, text: 'What can pupils do after eating?', options: ['Leave school', 'Use the gym', 'Take an exam', 'Read or talk quietly'], answer: 'D' },
    { n: 4, text: 'What change did teachers notice?', options: ['Pupils were ready to work sooner.', 'Pupils stopped using the library.', 'Families arrived earlier.', 'Older students changed schools.'], answer: 'A' },
    { n: 5, text: 'What does the school plan to do?', options: ['Make attendance compulsory.', 'Open the club more often.', 'Remove fruit from the menu.', 'Move it outside.'], answer: 'B' },
  ]),
  test('cefr-b1-4', 'B1', 'Test 4', 'A Train Station Garden', [
    'The platform at Westford station had a narrow strip of unused land. It was covered with weeds and litter, and passengers rarely noticed it while waiting for trains.',
    'A group of station workers suggested planting flowers and herbs there. They used old wooden boxes because digging near the railway tracks was not safe. Local shops donated soil, and passengers brought small plants from home.',
    'The garden is cared for by volunteers, who water it before the morning rush. The flowers make the platform more pleasant, but the project has another benefit: people now stop to talk while they look at the plants. The railway company is considering similar gardens at two other stations.',
  ], [
    { n: 1, text: 'What was on the unused land?', options: ['Trees and benches', 'Train equipment', 'Weeds and litter', 'A small café'], answer: 'C' },
    { n: 2, text: 'Why were wooden boxes used?', options: ['They were cheaper than flowers.', 'Passengers requested them.', 'The land was too wide.', 'Digging near the tracks was unsafe.'], answer: 'D' },
    { n: 3, text: 'Who donated soil?', options: ['Local shops', 'Train drivers', 'Tourists', 'The railway police'], answer: 'A' },
    { n: 4, text: 'When do volunteers water the garden?', options: ['During the night', 'Before the morning rush', 'After the last train', 'At lunchtime'], answer: 'B' },
    { n: 5, text: 'What may happen next?', options: ['The garden will close.', 'The boxes will be removed.', 'Two other stations may get gardens.', 'Passengers will plant trees on the tracks.'], answer: 'C' },
  ]),
  test('cefr-b1-5', 'B1', 'Test 5', 'A Weekend Without Screens', [
    'The residents of Oak House wanted families in the building to spend more time together. They suggested a weekend when people would not use televisions, tablets or phones in the shared rooms.',
    'Some residents were unsure at first. To make the idea easier, the organisers prepared board games, a cooking table and a short walking route. Children made a paper sign that said “Look up and talk”, which was placed near the entrance.',
    'The weekend was not completely screen-free because people still needed phones for emergencies. However, most families joined at least one activity. Several residents said they discovered neighbours with similar interests and wanted to repeat the event every few months.',
  ], [
    { n: 1, text: 'What did residents want families to do?', options: ['Move to a new building', 'Buy new phones', 'Watch more television', 'Spend more time together'], answer: 'D' },
    { n: 2, text: 'What helped people take part?', options: ['Organised activities', 'Free phones', 'Longer working hours', 'A competition at school'], answer: 'A' },
    { n: 3, text: 'Where was the children’s sign placed?', options: ['In a shop', 'Near the entrance', 'On the walking route', 'Inside a phone'], answer: 'B' },
    { n: 4, text: 'Why could people still use phones?', options: ['For playing games', 'For taking exams', 'For emergencies', 'For ordering food'], answer: 'C' },
    { n: 5, text: 'What did several residents want to do?', options: ['Cancel the activities', 'Remove the sign', 'Sell the board games', 'Repeat the event'], answer: 'D' },
  ]),

  test('cefr-b2-2', 'B2', 'Test 2', 'The Benefits of Repairing Clothes', [
    'Clothing repairs were once a normal part of household life, but cheap fashion has made it easy to replace damaged items. In many cities, however, repair workshops are becoming popular again among people who want to reduce waste or keep a favourite garment.',
    'A repair class teaches more than sewing. Participants learn to examine a fabric, choose a suitable thread and decide whether a repair will last. These decisions require patience because a quick solution may make the damage worse later.',
    'The classes also change how people value clothing. When someone has spent an evening repairing a coat, the coat may feel less disposable. This does not mean that repair is always cheaper than buying a new item, but it can make consumption more deliberate.',
  ], [
    { n: 1, text: 'Why are repair workshops becoming popular?', options: ['People want to avoid waste or preserve clothes.', 'New clothes are no longer available.', 'Sewing machines have disappeared.', 'Fashion companies require attendance.'], answer: 'A' },
    { n: 2, text: 'What must participants examine?', options: ['A shop’s prices', 'The fabric', 'A washing machine', 'A fashion magazine'], answer: 'B' },
    { n: 3, text: 'Why can a quick repair be a problem?', options: ['It always costs more.', 'It uses no thread.', 'It may cause more damage later.', 'It makes clothes too clean.'], answer: 'C' },
    { n: 4, text: 'How might repairing a coat change its value?', options: ['It becomes impossible to wear.', 'It loses all its colour.', 'It must be sold immediately.', 'It may feel less disposable.'], answer: 'D' },
    { n: 5, text: 'What qualification does the writer make?', options: ['Repair may not always cost less than buying new.', 'Repair is always cheaper.', 'Clothes cannot be repaired at home.', 'Fashion has no environmental impact.'], answer: 'A' },
  ]),
  test('cefr-b2-3', 'B2', 'Test 3', 'Why Cities Measure Noise', [
    'Noise is often treated as an unavoidable feature of urban life, yet long-term exposure can affect sleep, concentration and wellbeing. For this reason, many cities now use sensors to produce maps showing where noise is strongest and when it changes.',
    'A noise map is not simply a list of the loudest streets. A road that is busy for one hour may be less disruptive than a quieter road beside homes that remains active all night. Measurements therefore need to include time, location and the character of the sound.',
    'The maps can guide decisions about traffic, building design and public spaces. They do not solve disagreements automatically: residents may value a lively street while others want quiet. Nevertheless, shared evidence gives planners a better starting point for discussion.',
  ], [
    { n: 1, text: 'What can long-term noise affect?', options: ['Only hearing', 'Sleep and concentration', 'The weather', 'Public transport prices'], answer: 'B' },
    { n: 2, text: 'What do sensors help cities produce?', options: ['Weather forecasts', 'Building plans', 'Noise maps', 'Traffic tickets'], answer: 'C' },
    { n: 3, text: 'Why is time important in a noise map?', options: ['Sensors work only at night.', 'Roads move during the day.', 'Residents sleep in the street.', 'Noise may be disruptive at different times.'], answer: 'D' },
    { n: 4, text: 'Which decisions can maps inform?', options: ['Traffic and building design', 'School examination results', 'Clothing prices', 'Holiday destinations'], answer: 'A' },
    { n: 5, text: 'What is one limitation of the maps?', options: ['They automatically end disagreements.', 'People may have different ideas about desirable sound.', 'They cannot measure location.', 'They are useful only in villages.'], answer: 'B' },
  ]),
  test('cefr-b2-4', 'B2', 'Test 4', 'The Hidden Work of Museums', [
    'Visitors usually encounter museums through exhibitions, labels and guided tours. Behind these visible activities is a large amount of work that rarely attracts attention: checking the condition of objects, recording their history and deciding how they should be stored.',
    'Conservation is not always about making an object look new. Specialists may choose to preserve signs of age because they reveal how an object was used. A restoration that removes every mark could create a misleading impression of the past.',
    'Museums must also decide which objects to display and which to keep in storage. Space, light and security limit what can be shown. Digital catalogues make more collections discoverable, but an online image cannot provide all the information available from seeing an object directly.',
  ], [
    { n: 1, text: 'What work happens behind museum exhibitions?', options: ['Visitors write all the labels.', 'Every object is made new.', 'Objects are checked and recorded.', 'Guides sell the collection.'], answer: 'C' },
    { n: 2, text: 'Why might signs of age be preserved?', options: ['They make storage impossible.', 'They are always beautiful.', 'They reduce museum security.', 'They can show how an object was used.'], answer: 'D' },
    { n: 3, text: 'What could removing every mark do?', options: ['Create a misleading historical impression', 'Improve the object’s history', 'Make the object easier to date', 'Reveal the original user'], answer: 'A' },
    { n: 4, text: 'Why cannot museums display everything?', options: ['They lack visitors.', 'Space, light and security create limits.', 'Digital catalogues are illegal.', 'Objects have no history.'], answer: 'B' },
    { n: 5, text: 'What is a limitation of an online image?', options: ['It is always more expensive.', 'It cannot be stored.', 'It may not show every detail available in person.', 'It prevents any collection from being found.'], answer: 'C' },
  ]),
  test('cefr-b2-5', 'B2', 'Test 5', 'Making Meetings More Useful', [
    'Workplace meetings are often criticised for taking time without producing clear decisions. The problem is not necessarily the number of participants. A meeting can be productive when everyone understands its purpose and knows what preparation is expected.',
    'One useful practice is to send a short agenda in advance. Each item should explain whether the group is sharing information, discussing an issue or making a decision. This distinction helps participants bring the right evidence and prevents a discussion from continuing after a decision has already been made.',
    'Good follow-up matters as much as good preparation. Notes should identify the decision, the person responsible for the next step and a realistic deadline. Without this record, even an intelligent discussion may have little effect on future work.',
  ], [
    { n: 1, text: 'What makes a meeting productive?', options: ['The largest possible group', 'The longest discussion', 'No written information', 'A clear purpose and preparation'], answer: 'D' },
    { n: 2, text: 'What should an agenda explain?', options: ['The type of activity for each item', 'The cost of the office', 'Everyone’s salary', 'The meeting room’s colour'], answer: 'A' },
    { n: 3, text: 'How can an agenda help participants?', options: ['It removes all decisions.', 'It helps them bring suitable evidence.', 'It makes meetings longer.', 'It replaces the manager.'], answer: 'B' },
    { n: 4, text: 'What should follow-up notes include?', options: ['Only the meeting title', 'Every private conversation', 'A decision, responsibility and deadline', 'A new office design'], answer: 'C' },
    { n: 5, text: 'What may happen without a record?', options: ['All participants will remember every detail.', 'The meeting will become shorter.', 'The agenda will improve automatically.', 'A useful discussion may have little practical effect.'], answer: 'D' },
  ]),

  test('cefr-c1-2', 'C1', 'Test 2', 'The Politics of Public Space', [
    'Public space is often described as though it were neutral: a square, park or pavement available to everyone on equal terms. In practice, its design communicates assumptions about who is expected to stay, move, gather or remain invisible.',
    'A bench with a central divider may prevent sleeping, while bright lighting can make a place feel safer for some users and exposed for others. Such features are not merely technical solutions. They distribute comfort and inconvenience, sometimes without being discussed as political choices.',
    'This does not mean that every design decision is a deliberate attempt to exclude. Planners work with budgets, maintenance concerns and competing requests. The point is that these constraints still produce social effects, so public design should be evaluated by asking who benefits and who bears the cost.',
  ], [
    { n: 1, text: 'What assumption about public space does the writer challenge?', options: ['That it is neutral and equally available in practice', 'That parks require maintenance', 'That squares are always crowded', 'That design has no technical elements'], answer: 'A' },
    { n: 2, text: 'What might a central divider on a bench do?', options: ['Improve public transport', 'Prevent sleeping', 'Increase shade', 'Make lighting brighter'], answer: 'B' },
    { n: 3, text: 'Why are design features political?', options: ['They are chosen by politicians only.', 'They remove all public debate.', 'They distribute comfort and inconvenience.', 'They have no social effects.'], answer: 'C' },
    { n: 4, text: 'What qualification does the writer make?', options: ['Exclusion is always intentional.', 'Every decision is made without constraints.', 'Budgets never affect public space.', 'Not every design decision is deliberately exclusionary.'], answer: 'D' },
    { n: 5, text: 'What question should public design evaluation ask?', options: ['Who benefits and who bears the cost?', 'Who owns the brightest lamp?', 'Which park is oldest?', 'How many benches are painted?'], answer: 'A' },
  ]),
  test('cefr-c1-3', 'C1', 'Test 3', 'The Reliability of Memory', [
    'People often speak of memory as if it were a recording that can be replayed accurately. Psychological research suggests a more active process: when remembering, people reconstruct an event using stored details, later information and expectations about what probably happened.',
    'This flexibility is not simply a defect. It allows the mind to connect an experience with wider knowledge and to extract what may be useful in the future. A perfectly literal record would contain detail without necessarily providing meaning.',
    'The same process can create confidence without accuracy. Repeatedly hearing a particular version of an event may make it feel familiar, even when the version was introduced after the event. Confidence can therefore be evidence that a person remembers strongly, but not proof that the memory is correct.',
  ], [
    { n: 1, text: 'How does the writer describe memory?', options: ['As a perfect recording', 'As an active reconstruction', 'As a fixed biological photograph', 'As information without meaning'], answer: 'B' },
    { n: 2, text: 'Why can flexibility be useful?', options: ['It prevents people from learning.', 'It removes all stored details.', 'It connects experiences with wider knowledge.', 'It guarantees accuracy.'], answer: 'C' },
    { n: 3, text: 'What would a literal record lack?', options: ['Any details', 'A date', 'A connection to the past', 'Potential meaning'], answer: 'D' },
    { n: 4, text: 'How can later information affect memory?', options: ['It can become part of a familiar version of the event.', 'It always corrects the original memory.', 'It prevents confidence.', 'It is never noticed.'], answer: 'A' },
    { n: 5, text: 'What does confidence show?', options: ['That a person has forgotten the event.', 'That a memory feels strong, not necessarily that it is accurate.', 'That the event definitely happened as recalled.', 'That later information was irrelevant.'], answer: 'B' },
  ]),
  test('cefr-c1-4', 'C1', 'Test 4', 'Why Some Innovations Spread', [
    'An invention does not become influential merely because it is technically impressive. Its spread depends on networks of users, institutions willing to adopt it and rules that make participation possible. A useful device can remain marginal if it demands habits that people cannot easily develop.',
    'Early adopters are often important because they demonstrate an innovation in visible settings. Yet their enthusiasm may also distort expectations: a technology that works for a well-funded organisation may be difficult for a small group with limited staff or unreliable infrastructure.',
    'Successful adoption is therefore less like a sudden conversion than an adjustment between an idea and its environment. Designers who observe how people actually use a product can revise it, while policymakers can remove obstacles without assuming that regulation alone will create demand.',
  ], [
    { n: 1, text: 'What does an invention need besides technical quality?', options: ['A large advertising budget only', 'No changes in user habits', 'Users, institutions and workable rules', 'A ban on all regulation'], answer: 'C' },
    { n: 2, text: 'Why are early adopters influential?', options: ['They prevent any revision.', 'They always represent small groups.', 'They remove infrastructure problems.', 'They demonstrate the innovation publicly.'], answer: 'D' },
    { n: 3, text: 'What can early adopters distort?', options: ['Expectations about how easy adoption will be', 'The technical quality of every device', 'The number of institutions in a country', 'The need for any users'], answer: 'A' },
    { n: 4, text: 'How does the writer characterise adoption?', options: ['As an instant change in opinion', 'As an adjustment between an idea and its environment', 'As a process controlled only by policymakers', 'As a purely technical event'], answer: 'B' },
    { n: 5, text: 'What should designers do?', options: ['Assume regulation creates demand.', 'Ignore small organisations.', 'Observe use and revise the product.', 'Make habits more difficult.'], answer: 'C' },
  ]),
  test('cefr-c1-5', 'C1', 'Test 5', 'The Quiet Value of Translation', [
    'Translation is sometimes judged by how invisible it is: the best version, according to this view, allows readers to forget that a text crossed a linguistic border. Yet translation also involves choices about rhythm, cultural reference and the degree of strangeness a reader should encounter.',
    'A translator who explains every unfamiliar reference may make a work easy to follow but flatten its cultural texture. One who preserves every difficulty may respect the original yet leave readers without enough context. The task is not to choose between complete fluency and complete foreignness, but to negotiate between them.',
    'This negotiation is partly creative and partly ethical. Translators represent a writer to new readers, but they also represent new readers to the text. Their decisions can determine which voices travel widely and which remain difficult to access, especially when publishers prefer familiar styles.',
  ], [
    { n: 1, text: 'What common view of translation does the first paragraph describe?', options: ['It should preserve every difficulty.', 'It should explain every reference.', 'It should avoid cultural choices.', 'It should be invisible to readers.'], answer: 'D' },
    { n: 2, text: 'What risk comes from explaining every unfamiliar reference?', options: ['The work’s cultural texture may be flattened.', 'The original becomes more difficult.', 'The translator loses the language.', 'Readers cannot follow the plot.'], answer: 'A' },
    { n: 3, text: 'What balance should a translator negotiate?', options: ['Speed and price', 'Fluency and foreignness', 'Rhythm and grammar only', 'Publishers and libraries'], answer: 'B' },
    { n: 4, text: 'Why is translation partly ethical?', options: ['It removes all cultural differences.', 'It prevents publishers from making choices.', 'It affects which voices reach new readers.', 'It guarantees one correct reading.'], answer: 'C' },
    { n: 5, text: 'What may publishers sometimes prefer?', options: ['Untranslated references', 'Difficult access', 'Unpopular voices', 'Familiar styles'], answer: 'D' },
  ]),

  test('cefr-c2-2', 'C2', 'Test 2', 'Against the Myth of Neutral Data', [
    'Data is frequently presented as a corrective to opinion: numbers appear to promise a view of the world cleansed of interpretation. Yet data never arrives without decisions about what to count, how to classify it and which absences to treat as meaningful.',
    'This does not reduce measurement to arbitrary invention. Carefully designed methods can reveal patterns that individual experience misses. The point is rather that objectivity is achieved through visible procedures and criticism, not through pretending that the observer has no position.',
    'The consequences are practical. A policy based on a narrow indicator may improve that indicator while worsening conditions that were excluded from the model. Responsible analysis therefore asks not only whether a result is statistically sound, but also what the measure makes easier or harder to see.',
  ], [
    { n: 1, text: 'What does data appear to promise?', options: ['A view free from interpretation', 'A replacement for all methods', 'A record with no absences', 'An end to classification'], answer: 'A' },
    { n: 2, text: 'What decisions affect data?', options: ['Whether experience exists', 'What to count and how to classify it', 'Which observer has no position', 'How to avoid all criticism'], answer: 'B' },
    { n: 3, text: 'How is objectivity achieved?', options: ['By denying the observer’s position', 'By excluding individual experience', 'Through visible methods and criticism', 'Through arbitrary invention'], answer: 'C' },
    { n: 4, text: 'What danger can a narrow indicator create?', options: ['Making every result statistically weak', 'Preventing any policy from working', 'Removing all measurable outcomes', 'Improving one measure while worsening excluded conditions'], answer: 'D' },
    { n: 5, text: 'What should responsible analysis ask?', options: ['What the measure reveals and hides', 'Whether numbers are opinions', 'Why methods should be abandoned', 'How to eliminate all categories'], answer: 'A' },
  ]),
  test('cefr-c2-3', 'C2', 'Test 3', 'The Ethics of Attention', [
    'Attention is often described as a private resource, something an individual either controls or fails to control. In a media environment designed to compete for it, however, attention is also an economic and political relation: institutions arrange what appears urgent, visible and worthy of response.',
    'To call for greater concentration can therefore sound like a moral demand placed on the individual alone. Such advice has value, but it becomes incomplete when it ignores interfaces, incentives and working conditions that reward interruption. Self-discipline cannot be the only answer to an environment engineered around distraction.',
    'An ethics of attention would ask what forms of collective life are made possible by sustained notice. It would value the ability to remain with a difficult problem, but also the responsibility to decide whose suffering receives public attention and whose is repeatedly pushed aside.',
  ], [
    { n: 1, text: 'Why is attention described as more than a private resource?', options: ['Individuals have no control over it.', 'Institutions shape what becomes urgent and visible.', 'Media has no economic role.', 'Attention cannot be interrupted.'], answer: 'B' },
    { n: 2, text: 'What is incomplete about advice to concentrate?', options: ['It rejects every form of self-discipline.', 'It makes difficult problems disappear.', 'It may ignore systems that reward interruption.', 'It focuses too much on institutions.'], answer: 'C' },
    { n: 3, text: 'What cannot be the only answer to distraction?', options: ['Public attention', 'Collective life', 'Sustained notice', 'Self-discipline'], answer: 'D' },
    { n: 4, text: 'What would an ethics of attention value?', options: ['Staying with difficult problems', 'Constant interruption', 'Private control alone', 'The fastest response possible'], answer: 'A' },
    { n: 5, text: 'What political question does it raise?', options: ['Who owns every interface', 'Whose suffering receives public attention', 'Which problem is easiest', 'Why institutions need no incentives'], answer: 'B' },
  ]),
  test('cefr-c2-4', 'C2', 'Test 4', 'The Uses of Ambiguity', [
    'Ambiguity is commonly treated as a defect in communication, a failure to select one precise meaning. In literature and law alike, however, indeterminacy can be productive: it keeps interpretation open, exposes competing interests and prevents a text from being reduced to a single immediate use.',
    'This is not an argument for careless wording. A contract that leaves essential obligations unclear may distribute risk unfairly, while a scientific claim that relies on suggestive vagueness cannot be tested properly. The value of ambiguity depends on the kind of text and the consequences of misunderstanding it.',
    'The more useful distinction is therefore not between clear and unclear language, but between ambiguity that invites thought and ambiguity that conceals responsibility. Readers and institutions need the former in some contexts, while demanding the latter be resolved when decisions, rights or safety are at stake.',
  ], [
    { n: 1, text: 'Why can ambiguity be productive?', options: ['It makes every contract fairer.', 'It prevents all misunderstanding.', 'It keeps interpretation open and reveals competing interests.', 'It removes the need for readers.'], answer: 'C' },
    { n: 2, text: 'When is ambiguity dangerous?', options: ['When literature has several meanings', 'When readers think carefully', 'When interpretation remains open', 'When unclear obligations distribute risk unfairly'], answer: 'D' },
    { n: 3, text: 'What does the writer not argue for?', options: ['Careless wording', 'Open interpretation', 'Context-sensitive analysis', 'Clear safety decisions'], answer: 'A' },
    { n: 4, text: 'What distinction does the writer prefer?', options: ['Law versus literature', 'Thought-provoking ambiguity versus concealed responsibility', 'Clear texts versus long texts', 'Scientific claims versus contracts'], answer: 'B' },
    { n: 5, text: 'When should ambiguity be resolved?', options: ['Whenever a text is literary', 'Only when a reader dislikes it', 'When rights, safety or decisions are at stake', 'Never in institutional contexts'], answer: 'C' },
  ]),
  test('cefr-c2-5', 'C2', 'Test 5', 'What Institutions Remember', [
    'Institutions remember through files, procedures and buildings rather than through personal recollection. This memory is selective: what is recorded often reflects administrative priorities, while routine experiences and unsuccessful alternatives disappear unless someone deliberately preserves them.',
    'Archives can correct this selectivity, but they do not simply restore the past. The categories used to organise documents shape what future researchers can find, and the absence of a record may indicate neglect, secrecy or a practice that was never considered worth documenting.',
    'Institutional memory is consequently both an asset and a responsibility. It helps organisations avoid repeating mistakes, yet it can also preserve outdated assumptions as if they were established truths. Periodic review is necessary not to erase the past, but to distinguish inherited habits from reasons that still hold.',
  ], [
    { n: 1, text: 'How do institutions remember?', options: ['Through personal recollection alone', 'By preserving every routine experience', 'Without administrative priorities', 'Through records, procedures and buildings'], answer: 'D' },
    { n: 2, text: 'Why is institutional memory selective?', options: ['Some experiences and alternatives are not recorded.', 'Archives contain every possible category.', 'Buildings cannot preserve information.', 'Procedures always change quickly.'], answer: 'A' },
    { n: 3, text: 'What can document categories influence?', options: ['Whether the past existed', 'What future researchers are able to find', 'How buildings are constructed', 'Which mistakes organisations make today'], answer: 'B' },
    { n: 4, text: 'What can an absence of a record indicate?', options: ['That nothing happened', 'That archives are complete', 'Neglect, secrecy or low administrative value', 'That researchers need no context'], answer: 'C' },
    { n: 5, text: 'Why is periodic review needed?', options: ['To erase all institutional history', 'To replace every procedure', 'To prevent organisations learning from mistakes', 'To distinguish inherited habits from still-valid reasons'], answer: 'D' },
  ]),

  // ───────────────────────── A2 qo'shimcha testlar ─────────────────────────
  test('cefr-a2-2', 'A2', 'Test 2', 'A Trip to the Dentist', [
    'Last Tuesday, Omar had a toothache, so his mother took him to the dentist after school. The waiting room had a few toys and a fish tank, and Omar watched the fish while he waited.',
    'The dentist looked at Omar’s tooth and said it was not serious. She cleaned it and told Omar to brush his teeth twice a day. Omar was a little afraid, but the visit only took fifteen minutes.',
    'After the appointment, Omar’s mother bought him an ice cream because he was brave. Omar said he did not want to go to the dentist again soon, but he promised to clean his teeth every morning and evening.',
  ], [
    { n: 1, text: 'Why did Omar go to the dentist?', options: ['He had a toothache.', 'He wanted an ice cream.', 'He wanted to see fish.', 'His mother was ill.'], answer: 'A' },
    { n: 2, text: 'What was in the waiting room?', options: ['A television', 'Toys and a fish tank', 'A garden', 'A swimming pool'], answer: 'B' },
    { n: 3, text: 'How long did the appointment take?', options: ['One hour', 'Two hours', 'Fifteen minutes', 'Five minutes'], answer: 'C' },
    { n: 4, text: 'What did the dentist tell Omar to do?', options: ['Eat more ice cream', 'Come back the next day', 'Stop eating sweets completely', 'Brush his teeth twice a day'], answer: 'D' },
    { n: 5, text: 'What did Omar promise?', options: ['To clean his teeth every morning and evening', 'To never visit the dentist again', 'To buy his own ice cream', 'To watch the fish every day'], answer: 'A' },
  ]),
  test('cefr-a2-3', 'A2', 'Test 3', 'Buying a Birthday Present', [
    'Lola wanted to buy a present for her best friend Dilnoza. Dilnoza’s birthday was on Saturday, and Lola had only ten dollars to spend.',
    'Lola went to three shops in the town centre. In the first shop, the books were too expensive. In the second shop, she found a nice notebook with a blue cover, but it was still a little expensive. In the third shop, she found the same notebook for eight dollars.',
    'Lola bought the notebook and a small chocolate bar with her last two dollars. She wrapped the present in yellow paper because yellow is Dilnoza’s favourite colour. Dilnoza was very happy when she opened it on Saturday.',
  ], [
    { n: 1, text: 'Why did Lola go shopping?', options: ['To buy new shoes', 'To buy a present for Dilnoza', 'To buy a birthday cake', 'To buy a dress'], answer: 'B' },
    { n: 2, text: 'How much money did Lola have?', options: ['Twenty dollars', 'Five dollars', 'Ten dollars', 'Fifteen dollars'], answer: 'C' },
    { n: 3, text: 'Where did Lola buy the notebook?', options: ['In the first shop', 'In the second shop', 'Online', 'In the third shop'], answer: 'D' },
    { n: 4, text: 'What else did Lola buy?', options: ['A small chocolate bar', 'A pen', 'A bag', 'A hat'], answer: 'A' },
    { n: 5, text: 'Why did Lola use yellow paper?', options: ['It was the cheapest paper.', 'It is Dilnoza’s favourite colour.', 'It was the only paper in the shop.', 'Dilnoza asked for yellow paper.'], answer: 'B' },
  ]),
  test('cefr-a2-4', 'A2', 'Test 4', 'A Rainy Saturday', [
    'On Saturday morning, the Karimov family planned to go to the park. But when they woke up, it was raining heavily, so they had to change their plan.',
    'Instead, they decided to stay at home and play board games. The children also helped their father make pizza for lunch. In the afternoon, they watched a film together on the sofa.',
    'By evening, the rain had stopped, so the family went for a short walk before dinner. They agreed that a rainy day at home can still be a happy day.',
  ], [
    { n: 1, text: 'What was the family’s first plan?', options: ['To go to the cinema', 'To visit their grandmother', 'To go to the park', 'To go shopping'], answer: 'C' },
    { n: 2, text: 'Why did they change their plan?', options: ['The park was closed.', 'They woke up too late.', 'They had no money.', 'It was raining heavily.'], answer: 'D' },
    { n: 3, text: 'What did the children help with?', options: ['Making pizza', 'Cleaning the house', 'Washing the car', 'Painting a wall'], answer: 'A' },
    { n: 4, text: 'What did the family do in the afternoon?', options: ['Played football', 'Watched a film', 'Went swimming', 'Visited a museum'], answer: 'B' },
    { n: 5, text: 'What happened in the evening?', options: ['It started raining again.', 'They went to bed early.', 'The rain stopped and they went for a walk.', 'They had visitors.'], answer: 'C' },
  ]),
  test('cefr-a2-5', 'A2', 'Test 5', 'Moving to a New Flat', [
    'The Saidov family moved to a new flat last month. The new flat is bigger than the old one, and it has a small balcony where they can see the mountains.',
    'At first, the children were sad to leave their old friends. But they soon met new children in the building, and they now play together every afternoon after school.',
    'The family still needs to buy some furniture for the living room. They are planning to visit a furniture shop next weekend to choose a new sofa and a table.',
  ], [
    { n: 1, text: 'What does the new flat have?', options: ['A swimming pool', 'A garage', 'A garden', 'A small balcony'], answer: 'D' },
    { n: 2, text: 'How did the children feel at first?', options: ['Sad to leave their old friends', 'Excited about the mountains', 'Afraid of the new building', 'Happy to change schools'], answer: 'A' },
    { n: 3, text: 'What do the children do every afternoon now?', options: ['Do homework together', 'Play with new children', 'Watch television', 'Visit their old friends'], answer: 'B' },
    { n: 4, text: 'What does the family still need?', options: ['A new car', 'A bigger balcony', 'Furniture for the living room', 'New school bags'], answer: 'C' },
    { n: 5, text: 'What are they planning to do next weekend?', options: ['Visit the mountains', 'Meet their old friends', 'Paint the flat', 'Visit a furniture shop'], answer: 'D' },
  ]),
  test('cefr-a2-6', 'A2', 'Test 6', 'Cooking with Grandma', [
    'Every Sunday, Aisha visits her grandmother, and they cook lunch together. Aisha’s favourite dish to make is vegetable soup, because her grandmother lets her cut the carrots.',
    'Last Sunday, they also made bread for the first time. Aisha’s grandmother showed her how to mix the flour, water and salt. They waited one hour for the bread to rise before putting it in the oven.',
    'The bread was not perfect — it was a little hard — but Aisha was proud of it. She wants to make bread again next Sunday and try to make it softer.',
  ], [
    { n: 1, text: 'What does Aisha do every Sunday?', options: ['Cooks lunch with her grandmother', 'Goes to school', 'Visits a museum', 'Plays football'], answer: 'A' },
    { n: 2, text: 'What is Aisha’s favourite dish to make?', options: ['Fried rice', 'Vegetable soup', 'Chicken salad', 'Fruit cake'], answer: 'B' },
    { n: 3, text: 'What did they make for the first time?', options: ['Pizza', 'Cake', 'Bread', 'Soup'], answer: 'C' },
    { n: 4, text: 'How long did they wait for the bread to rise?', options: ['Ten minutes', 'Three hours', 'One day', 'One hour'], answer: 'D' },
    { n: 5, text: 'What does Aisha want to do next Sunday?', options: ['Make softer bread', 'Make vegetable soup again', 'Visit a different relative', 'Buy bread from a shop'], answer: 'A' },
  ]),
  test('cefr-a2-7', 'A2', 'Test 7', 'A Day at the Zoo', [
    'Last weekend, Farrukh’s school organised a trip to the city zoo. The students travelled there by bus, and the journey took about thirty minutes.',
    'At the zoo, Farrukh’s favourite animals were the elephants because they were very big and gentle. His friend Bekzod preferred the monkeys because they were funny to watch.',
    'Before leaving, the class had a picnic near the lake inside the zoo. The teacher reminded everyone to put their rubbish in the bins before they returned to the bus.',
  ], [
    { n: 1, text: 'How did the students travel to the zoo?', options: ['By train', 'By bus', 'By car', 'On foot'], answer: 'B' },
    { n: 2, text: 'How long did the journey take?', options: ['About two hours', 'About ten minutes', 'About thirty minutes', 'About one hour'], answer: 'C' },
    { n: 3, text: 'What were Farrukh’s favourite animals?', options: ['Monkeys', 'Lions', 'Birds', 'Elephants'], answer: 'D' },
    { n: 4, text: 'Why did Bekzod like the monkeys?', options: ['They were funny to watch.', 'They were very big.', 'They were quiet.', 'They were close to the bus.'], answer: 'A' },
    { n: 5, text: 'What did the teacher remind the students to do?', options: ['Buy souvenirs', 'Put their rubbish in the bins', 'Stay near the elephants', 'Take photographs'], answer: 'B' },
  ]),
  test('cefr-a2-8', 'A2', 'Test 8', 'Losing a Bus Ticket', [
    'Gulnora was travelling home from work when she realised she could not find her bus ticket. She looked in her bag and her pockets, but it was not there.',
    'The bus driver was kind and let her stay on the bus until the next stop. Gulnora explained that she had bought the ticket that morning, and the driver believed her.',
    'When Gulnora got home, she found the ticket in her coat pocket. She had put it there without noticing. She decided to keep her tickets in the same place every day after that.',
  ], [
    { n: 1, text: 'What did Gulnora lose?', options: ['Her phone', 'Her keys', 'Her bus ticket', 'Her umbrella'], answer: 'C' },
    { n: 2, text: 'What did the bus driver do?', options: ['Asked her to leave the bus', 'Called the police', 'Gave her a new ticket', 'Let her stay until the next stop'], answer: 'D' },
    { n: 3, text: 'When had Gulnora bought the ticket?', options: ['That morning', 'The day before', 'A week earlier', 'At the bus stop'], answer: 'A' },
    { n: 4, text: 'Where did Gulnora find the ticket?', options: ['In her bag', 'In her coat pocket', 'On the bus floor', 'At her office'], answer: 'B' },
    { n: 5, text: 'What did Gulnora decide to do?', options: ['Stop using the bus', 'Buy two tickets every day', 'Keep her tickets in the same place', 'Walk to work instead'], answer: 'C' },
  ]),
  test('cefr-a2-9', 'A2', 'Test 9', 'A New Pet', [
    'For his tenth birthday, Jasur asked his parents for a pet. After talking about it, his parents agreed to get a small dog from a local shelter.',
    'Jasur named the dog Max. At first, Max was shy and hid under the table, but after a few days he became more confident and started playing in the garden.',
    'Jasur now walks Max every morning before school. He says that taking care of Max has taught him to be more responsible, and his parents are proud of him.',
  ], [
    { n: 1, text: 'What did Jasur ask for on his birthday?', options: ['A bicycle', 'A computer game', 'New shoes', 'A pet'], answer: 'D' },
    { n: 2, text: 'Where did the dog come from?', options: ['A local shelter', 'A friend’s house', 'A pet shop', 'The countryside'], answer: 'A' },
    { n: 3, text: 'How did Max behave at first?', options: ['Noisy and excited', 'Shy, hiding under the table', 'Sleepy all day', 'Afraid of the garden'], answer: 'B' },
    { n: 4, text: 'What does Jasur do every morning?', options: ['Feeds Max after school', 'Takes Max to the vet', 'Walks Max before school', 'Plays with Max in the evening'], answer: 'C' },
    { n: 5, text: 'What has Jasur learned?', options: ['To be more patient with people', 'To cook simple meals', 'To clean his room', 'To be more responsible'], answer: 'D' },
  ]),
  test('cefr-a2-10', 'A2', 'Test 10', 'Working at a Shop', [
    'Nilufar works part-time at a small clothes shop on Saturdays. Her job is to help customers find the correct size and to keep the shelves tidy.',
    'Last Saturday was very busy because there was a big sale. Nilufar helped many customers and worked two extra hours. She was tired, but she enjoyed talking to the customers.',
    'At the end of the day, the shop manager thanked Nilufar for her hard work and gave her a small bonus. Nilufar plans to save the money for a new phone.',
  ], [
    { n: 1, text: 'When does Nilufar work at the shop?', options: ['On Saturdays', 'Every day', 'On Sundays', 'In the evenings only'], answer: 'A' },
    { n: 2, text: 'What is Nilufar’s job?', options: ['Making clothes', 'Helping customers and keeping shelves tidy', 'Cleaning the shop windows', 'Managing the shop'], answer: 'B' },
    { n: 3, text: 'Why was last Saturday busy?', options: ['The shop had new clothes.', 'It was a holiday.', 'There was a big sale.', 'The shop was closing.'], answer: 'C' },
    { n: 4, text: 'How many extra hours did Nilufar work?', options: ['Five', 'One', 'Four', 'Two'], answer: 'D' },
    { n: 5, text: 'What does Nilufar plan to do with the bonus?', options: ['Save it for a new phone', 'Buy new clothes', 'Give it to her parents', 'Spend it on a trip'], answer: 'A' },
  ]),

  // ───────────────────────── B1 qo'shimcha testlar ─────────────────────────
  test('cefr-b1-6', 'B1', 'Test 6', 'The Sports Club That Came Back', [
    'Ten years ago, the Hillview Sports Club closed because it did not have enough money. The football pitch became covered with weeds, and the clubhouse was left empty.',
    'Last year, a group of former members decided to reopen the club. They organised fundraising events, repaired the clubhouse roof and asked local businesses for donations of equipment.',
    'The club reopened in the spring with three youth football teams and a weekly running group for adults. Membership is still growing, and the organisers hope to add a second pitch next year.',
  ], [
    { n: 1, text: 'Why did the club close ten years ago?', options: ['The pitch was sold.', 'It did not have enough money.', 'There were no players.', 'The clubhouse burned down.'], answer: 'B' },
    { n: 2, text: 'Who decided to reopen the club?', options: ['The local council', 'A national sports company', 'A group of former members', 'New residents of the town'], answer: 'C' },
    { n: 3, text: 'How did they get equipment?', options: ['A government grant', 'Selling the clubhouse', 'Charging high membership fees', 'Donations from local businesses'], answer: 'D' },
    { n: 4, text: 'What does the club now offer?', options: ['Youth football teams and a running group', 'Only adult football', 'Swimming lessons', 'Tennis courses'], answer: 'A' },
    { n: 5, text: 'What do the organisers hope to do next year?', options: ['Close the running group', 'Add a second pitch', 'Move to a new location', 'Reduce membership numbers'], answer: 'B' },
  ]),
  test('cefr-b1-7', 'B1', 'Test 7', 'A City Learns to Cycle', [
    'Five years ago, very few people in Dalton cycled to work, mainly because drivers and cyclists had to share narrow, busy roads. The local council wanted to change this.',
    'The council built a network of cycle paths separated from traffic by a low barrier. It also introduced a bike-hire scheme with stations across the city, so people without their own bicycle could still cycle short distances.',
    'Three years after the changes, surveys show that twice as many residents now cycle regularly. Some shop owners initially worried about losing customers who arrived by car, but many say that cyclists now stop more often because parking a bike is quicker than parking a car.',
  ], [
    { n: 1, text: 'Why did few people cycle five years ago?', options: ['Bicycles were too expensive.', 'The city had no flat roads.', 'Cyclists had to share narrow roads with cars.', 'Cycling was against the law.'], answer: 'C' },
    { n: 2, text: 'What did the council build?', options: ['New car parks', 'A tram system', 'Wider roads for cars', 'Cycle paths separated from traffic'], answer: 'D' },
    { n: 3, text: 'What did the bike-hire scheme allow?', options: ['People without a bicycle to cycle short distances', 'Free bus travel', 'Cyclists to avoid paying tax', 'Tourists to rent cars'], answer: 'A' },
    { n: 4, text: 'What happened after three years?', options: ['Cycling numbers fell.', 'Twice as many residents cycled regularly.', 'All car parks closed.', 'The scheme was cancelled.'], answer: 'B' },
    { n: 5, text: 'Why are some shop owners now positive?', options: ['Car drivers spend more money.', 'Bicycles are now sold in shops.', 'Cyclists stop at shops more often.', 'Fewer customers visit by car.'], answer: 'C' },
  ]),
  test('cefr-b1-8', 'B1', 'Test 8', 'Students Who Teach', [
    'At Riverdale College, final-year students can join a programme in which they tutor younger pupils in local schools once a week. The programme began as a small pilot with only ten students.',
    'Tutors usually help with subjects they are confident in, such as maths or English, and sessions take place after school. Pupils say that lessons feel less stressful because a tutor is closer to their own age than a teacher.',
    'The college has found an unexpected benefit: tutors often improve their own understanding of a subject while explaining it to someone else. Demand for places has grown so much that the college is now planning to double the number of student tutors next year.',
  ], [
    { n: 1, text: 'How did the programme begin?', options: ['As a compulsory course', 'As an online course', 'As a competition between schools', 'As a small pilot with ten students'], answer: 'D' },
    { n: 2, text: 'When do the tutoring sessions happen?', options: ['After school, once a week', 'During school holidays', 'Every morning', 'At weekends only'], answer: 'A' },
    { n: 3, text: 'Why do pupils find the lessons less stressful?', options: ['The lessons are shorter.', 'The tutor is closer to their own age.', 'There is no homework.', 'The sessions happen online.'], answer: 'B' },
    { n: 4, text: 'What unexpected benefit did the college find?', options: ['Pupils stop needing teachers.', 'The college saves money.', 'Tutors improve their own understanding.', 'Tutors receive extra qualifications.'], answer: 'C' },
    { n: 5, text: 'What is the college planning to do next year?', options: ['End the programme', 'Charge pupils a fee', 'Reduce the number of subjects offered', 'Double the number of student tutors'], answer: 'D' },
  ]),
  test('cefr-b1-9', 'B1', 'Test 9', 'The Street That Cleaned Itself Up', [
    'Market Street used to be known for litter, broken street lamps and empty shops. Many residents avoided walking there after dark.',
    'A small group of neighbours started a monthly clean-up, collecting rubbish and painting over graffiti. The local council later agreed to repair the street lamps once it saw how active the group had become.',
    'Within two years, three of the empty shops had reopened, including a bakery that now employs two local teenagers. Residents say the street feels safer, although some admit that occasional litter still appears after busy weekends.',
  ], [
    { n: 1, text: 'What was Market Street known for?', options: ['Litter and broken lamps', 'Expensive shops', 'Heavy traffic', 'Loud music at night'], answer: 'A' },
    { n: 2, text: 'What did the group of neighbours do?', options: ['Opened a new shop', 'Organised a monthly clean-up', 'Built new street lamps', 'Reported residents to the police'], answer: 'B' },
    { n: 3, text: 'Why did the council repair the lamps?', options: ['Residents paid for the repairs.', 'A new shop requested it.', 'It saw how active the group had become.', 'It was part of an old plan.'], answer: 'C' },
    { n: 4, text: 'What reopened within two years?', options: ['The old cinema', 'A public library', 'A bus station', 'Three empty shops, including a bakery'], answer: 'D' },
    { n: 5, text: 'What do some residents admit?', options: ['Litter still appears after busy weekends.', 'The street is more dangerous now.', 'The bakery closed again.', 'The council stopped helping.'], answer: 'A' },
  ]),
  test('cefr-b1-10', 'B1', 'Test 10', 'Learning a Language as an Adult', [
    'Many adults believe that learning a new language becomes impossible after a certain age. Teachers who work with adult learners, however, say that motivation often matters more than age.',
    'Adult learners usually have clearer goals than children — for example, speaking with family members or managing a new job — which can help them stay focused during difficult lessons. They also bring more life experience, which can make it easier to remember new vocabulary connected to familiar situations.',
    'The main challenge for adults is often finding regular time to practise, since work and family responsibilities leave little free time. Teachers recommend short daily practice, such as ten minutes of listening, rather than one long lesson per week.',
  ], [
    { n: 1, text: 'What do many adults believe about language learning?', options: ['That it is easier than for children', 'That it becomes impossible after a certain age', 'That it requires no motivation', 'That grammar is unnecessary'], answer: 'B' },
    { n: 2, text: 'According to teachers, what matters more than age?', options: ['Natural talent', 'Classroom size', 'Motivation', 'The cost of lessons'], answer: 'C' },
    { n: 3, text: 'What advantage do adult learners often have?', options: ['More free time than children', 'Better memory for grammar rules', 'Access to free classes', 'Clearer goals than children'], answer: 'D' },
    { n: 4, text: 'What is the main challenge for adults?', options: ['Finding regular time to practise', 'Understanding basic grammar', 'Paying for lessons', 'Finding a teacher'], answer: 'A' },
    { n: 5, text: 'What do teachers recommend?', options: ['One long lesson per week', 'Short daily practice', 'Learning only at weekends', 'Avoiding listening practice'], answer: 'B' },
  ]),

  // ───────────────────────── B2 qo'shimcha testlar ─────────────────────────
  test('cefr-b2-6', 'B2', 'Test 6', 'The Rise of Hot-Desking', [
    'In many modern offices, employees no longer have a fixed desk. Instead, they choose a different workspace each day depending on the task, a practice commonly known as hot-desking.',
    'Supporters argue that the system encourages collaboration, since employees from different teams are more likely to sit together and exchange ideas. It can also reduce the amount of office space a company needs, since not everyone is present every day.',
    'Critics point out that hot-desking can make employees feel less connected to their workplace and can waste time each morning searching for an available desk. Some companies have responded by allowing staff to reserve a desk in advance through an app, combining flexibility with a degree of predictability.',
  ], [
    { n: 1, text: 'What is hot-desking?', options: ['Working only from home', 'Sharing a desk with one colleague permanently', 'Choosing a different workspace each day', 'Working longer hours for more pay'], answer: 'C' },
    { n: 2, text: 'Why do supporters say it encourages collaboration?', options: ['It reduces the need for meetings.', 'It increases salaries.', 'It removes the need for managers.', 'Employees from different teams sit together.'], answer: 'D' },
    { n: 3, text: 'What financial benefit does hot-desking offer companies?', options: ['Less office space is needed.', 'Lower salaries can be paid.', 'Fewer managers are required.', 'Rent always decreases.'], answer: 'A' },
    { n: 4, text: 'What is one criticism of hot-desking?', options: ['It makes offices too quiet.', 'Employees may feel less connected to their workplace.', 'It increases office costs.', 'It prevents any collaboration.'], answer: 'B' },
    { n: 5, text: 'How have some companies responded to criticism?', options: ['By removing hot-desking completely', 'By reducing employee numbers', 'By allowing desk reservations through an app', 'By banning the use of apps at work'], answer: 'C' },
  ]),
  test('cefr-b2-7', 'B2', 'Test 7', 'Regulating Street Food', [
    'Food trucks have become a familiar sight in many city centres, offering cheaper and more varied meals than traditional restaurants. Their growing popularity, however, has led some cities to introduce new regulations.',
    'Supporters of regulation argue that clear rules on hygiene and parking protect both customers and nearby businesses, which sometimes complain about competition and street congestion. Without guidelines, inspections can also become inconsistent, leaving customers uncertain about food safety.',
    'Critics worry that overly strict rules could push smaller, independent vendors out of business, since large companies can more easily afford licence fees and paperwork. Several cities have tried to balance these concerns by offering reduced fees to first-time vendors and longer transition periods before new rules take full effect.',
  ], [
    { n: 1, text: 'Why have food trucks become popular?', options: ['They are required by law in city centres.', 'They are owned by large restaurant chains.', 'They operate only at night.', 'They offer cheaper and more varied meals.'], answer: 'D' },
    { n: 2, text: 'What do supporters of regulation argue?', options: ['Clear rules protect customers and businesses.', 'Regulation should be removed completely.', 'Food trucks need no hygiene checks.', 'Competition should be encouraged without rules.'], answer: 'A' },
    { n: 3, text: 'What happens without clear guidelines?', options: ['Food becomes automatically safer.', 'Inspections can become inconsistent.', 'Vendors pay lower fees.', 'Competition disappears.'], answer: 'B' },
    { n: 4, text: 'What is a concern of critics?', options: ['Regulations are too easy to follow.', 'Large companies will close.', 'Strict rules could push out small vendors.', 'Food trucks will disappear completely.'], answer: 'C' },
    { n: 5, text: 'How have some cities tried to balance these concerns?', options: ['Banning food trucks entirely', 'Removing all licence requirements', 'Increasing fees for every vendor', 'Offering reduced fees to first-time vendors'], answer: 'D' },
  ]),
  test('cefr-b2-8', 'B2', 'Test 8', 'Rethinking the Open-Plan Classroom', [
    'During the 1970s, many schools replaced classrooms with large open-plan spaces, intended to encourage flexible, student-centred teaching. Walls between rooms were removed, allowing several classes to share one large area.',
    'In practice, many teachers found the noise from neighbouring classes distracting, and it became difficult to maintain the quiet needed for certain types of focused work. Several studies later suggested that pupils in noisier open-plan rooms made slower academic progress than those in enclosed classrooms.',
    'Today, some schools are returning to a middle approach: flexible spaces that can be divided using movable partitions. This allows teachers to open up the room for group activities while still being able to create a quieter environment when needed.',
  ], [
    { n: 1, text: 'Why were open-plan classrooms introduced in the 1970s?', options: ['To encourage flexible, student-centred teaching', 'To save money on construction', 'To reduce the number of teachers needed', 'To make schools quieter'], answer: 'A' },
    { n: 2, text: 'What problem did many teachers find?', options: ['There was too much space for each class.', 'Noise from neighbouring classes was distracting.', 'Pupils disliked group activities.', 'Walls made rooms too dark.'], answer: 'B' },
    { n: 3, text: 'What did later studies suggest?', options: ['Open-plan rooms improved all pupils’ results.', 'Noise had no effect on learning.', 'Pupils in noisier rooms made slower progress.', 'Enclosed classrooms were always worse.'], answer: 'C' },
    { n: 4, text: 'What approach are some schools now using?', options: ['A complete return to fixed small classrooms', 'Removing all classroom walls permanently', 'Teaching only online', 'Flexible spaces with movable partitions'], answer: 'D' },
    { n: 5, text: 'What does this approach allow teachers to do?', options: ['Create a quieter environment when needed', 'Avoid group activities entirely', 'Teach larger classes than before', 'Remove the need for partitions'], answer: 'A' },
  ]),
  test('cefr-b2-9', 'B2', 'Test 9', 'Trialling a Shorter Working Week', [
    'A growing number of companies have experimented with a four-day working week, in which employees work their usual number of hours over four days instead of five, or occasionally reduce their total hours with no cut in pay.',
    'Early trials reported improvements in employee wellbeing and, in some cases, productivity, as staff arrived more rested and focused. Supporters argue that longer weekends also reduce commuting and may lower a company’s energy use.',
    'Not every industry has found the model easy to apply. Businesses that depend on being available to customers throughout the week, such as healthcare or retail, have had to redesign shift patterns carefully to avoid gaps in service, and some smaller firms worry about the cost of maintaining output with fewer working hours.',
  ], [
    { n: 1, text: 'What is a four-day working week?', options: ['Working five short days instead of four', 'Working usual hours over four days instead of five', 'Reducing pay in exchange for fewer hours', 'Allowing employees to choose any four days'], answer: 'B' },
    { n: 2, text: 'What have early trials reported?', options: ['A large drop in productivity', 'No change in employee wellbeing', 'Improvements in wellbeing and sometimes productivity', 'Increased sick leave'], answer: 'C' },
    { n: 3, text: 'What do supporters say about longer weekends?', options: ['They increase company costs.', 'They make employees less focused.', 'They are unpopular with staff.', 'They reduce commuting and energy use.'], answer: 'D' },
    { n: 4, text: 'Which industries find the model harder to apply?', options: ['Those needing availability all week, like healthcare', 'Those with flexible customers', 'Technology companies', 'Companies with few employees'], answer: 'A' },
    { n: 5, text: 'What worry do some smaller firms have?', options: ['Losing all their customers', 'The cost of maintaining output with fewer hours', 'Being forced to close early', 'Paying higher taxes'], answer: 'B' },
  ]),
  test('cefr-b2-10', 'B2', 'Test 10', 'The Risks of Public Wi-Fi', [
    'Free Wi-Fi in cafés, airports and hotels has become a standard expectation for travellers and customers. Many users connect without considering that these open networks can expose their devices to security risks.',
    'On an unsecured network, a skilled attacker on the same connection can potentially intercept data being sent, including passwords or payment information, particularly on websites that do not encrypt their traffic. Public networks can also be imitated: a device offering free Wi-Fi may be set up specifically to collect data from anyone who connects to it.',
    'Experts recommend avoiding sensitive activities, such as online banking, while using public Wi-Fi, and suggest using a virtual private network, which encrypts data travelling between a device and the internet. Simple habits, such as checking that a website address begins with a secure prefix, also reduce the risk considerably.',
  ], [
    { n: 1, text: 'What have many users stopped considering?', options: ['The cost of using Wi-Fi', 'The speed of their connection', 'The security risks of open networks', 'The location of Wi-Fi hotspots'], answer: 'C' },
    { n: 2, text: 'What can happen on an unsecured network?', options: ['Devices automatically become encrypted.', 'Internet speed always increases.', 'Websites stop working correctly.', 'Data such as passwords may be intercepted.'], answer: 'D' },
    { n: 3, text: 'What can a fake Wi-Fi network do?', options: ['Collect data from anyone who connects', 'Improve a device’s security automatically', 'Block all websites', 'Slow down every device nearby'], answer: 'A' },
    { n: 4, text: 'What do experts recommend avoiding on public Wi-Fi?', options: ['Checking emails', 'Sensitive activities like online banking', 'Reading the news', 'Browsing social media'], answer: 'B' },
    { n: 5, text: 'What does a virtual private network do?', options: ['Increases internet speed', 'Removes the need for passwords', 'Encrypts data travelling to the internet', 'Blocks all advertisements'], answer: 'C' },
  ]),

  // ───────────────────────── C1 qo'shimcha testlar ─────────────────────────
  test('cefr-c1-6', 'C1', 'Test 6', 'Designing for Attention', [
    'Many digital products are explicitly designed to capture and hold user attention, employing techniques such as infinite scrolling, unpredictable rewards and notifications timed to maximise engagement. Critics describe this as an attention economy, in which a user’s time and focus become the product being sold to advertisers.',
    'Defenders of these techniques note that engagement is not inherently harmful; a well-designed interface can also make genuinely useful services more accessible. The concern is less about engagement itself than about design choices that exploit psychological vulnerabilities without the user’s informed consent.',
    'Some designers have begun to advocate for “humane design”, which prioritises a user’s long-term wellbeing over short-term engagement metrics. This might include features that encourage natural stopping points or make usage statistics visible to the user, though such features are rarely adopted by companies whose revenue depends on continuous attention.',
  ], [
    { n: 1, text: 'What is the attention economy?', options: ['A method for reducing advertising', 'A government policy on technology', 'A type of financial market', 'A system where user attention becomes a product sold to advertisers'], answer: 'D' },
    { n: 2, text: 'What do defenders of engagement techniques argue?', options: ['Engagement is not inherently harmful.', 'All notifications should be banned.', 'Useful services cannot be engaging.', 'Attention cannot be measured.'], answer: 'A' },
    { n: 3, text: 'What is the writer’s main concern?', options: ['The existence of notifications in general', 'Design choices that exploit psychological vulnerabilities', 'The speed of modern apps', 'The cost of digital products'], answer: 'B' },
    { n: 4, text: 'What does humane design prioritise?', options: ['Maximum engagement metrics', 'Advertiser profits', 'A user’s long-term wellbeing', 'Faster app loading times'], answer: 'C' },
    { n: 5, text: 'Why are humane design features rarely adopted?', options: ['Users dislike visible usage statistics.', 'They are too expensive to build.', 'Regulators have banned them.', 'Companies depend on continuous attention for revenue.'], answer: 'D' },
  ]),
  test('cefr-c1-7', 'C1', 'Test 7', 'Bias in Automated Hiring', [
    'As companies adopt software to screen job applications, concerns have grown about whether these systems can introduce bias rather than eliminate it. Algorithms are typically trained on historical hiring data, which may reflect past patterns of discrimination even when no such intention exists in the present.',
    'A system trained to favour candidates resembling previously successful employees, for instance, may unintentionally disadvantage groups who were historically underrepresented in a given role, regardless of their actual qualifications. Because such systems often operate as “black boxes”, it can be difficult for either applicants or employers to identify exactly where bias has entered the process.',
    'Some organisations now audit their hiring algorithms using independent testers, while regulators in several countries have proposed requiring companies to explain significant automated decisions. Such measures do not guarantee fairness, but they shift responsibility back toward human oversight of a process that can otherwise appear neutral simply because it is automated.',
  ], [
    { n: 1, text: 'What concern has grown about hiring software?', options: ['It may introduce bias rather than eliminate it.', 'It is too slow to be useful.', 'It costs too much for small companies.', 'It cannot read most applications.'], answer: 'A' },
    { n: 2, text: 'Why can historical data cause bias?', options: ['It is always inaccurate.', 'It may reflect past patterns of discrimination.', 'It excludes all qualified candidates.', 'It changes too quickly to be useful.'], answer: 'B' },
    { n: 3, text: 'Why are these systems called “black boxes”?', options: ['They are physically black in colour.', 'They are illegal in most countries.', 'It is difficult to identify where bias enters the process.', 'They require no data to function.'], answer: 'C' },
    { n: 4, text: 'What have some organisations started doing?', options: ['Removing all software from hiring', 'Hiring only through personal recommendations', 'Ignoring regulatory requirements', 'Auditing hiring algorithms with independent testers'], answer: 'D' },
    { n: 5, text: 'What do such measures shift responsibility toward?', options: ['Human oversight of the process', 'Full automation without checks', 'Candidates themselves', 'International regulators only'], answer: 'A' },
  ]),
  test('cefr-c1-8', 'C1', 'Test 8', 'The Decline of Handwriting', [
    'As keyboards and touchscreens become central to daily communication, handwriting instruction has been quietly reduced or removed from many school curricula. Supporters of this shift argue that typing is now the more practical skill, given how rarely adults write by hand outside of brief notes.',
    'Researchers studying handwriting, however, point to evidence that the physical act of forming letters by hand engages different cognitive processes than typing, potentially supporting memory and early literacy in ways that typing does not fully replicate. This does not necessarily mean handwriting should dominate instruction, but it complicates the assumption that it is simply an outdated skill.',
    'A reasonable compromise, favoured by some educators, treats handwriting as one tool among several rather than a core competency to be mastered for its own sake. Under this approach, children might practise handwriting enough to support early learning while developing typing skills in parallel for later academic and professional life.',
  ], [
    { n: 1, text: 'What has happened to handwriting instruction in many schools?', options: ['It has become compulsory for all ages.', 'It has been reduced or removed.', 'It has been replaced by art classes.', 'It has expanded significantly.'], answer: 'B' },
    { n: 2, text: 'What do supporters of this shift argue?', options: ['Handwriting improves typing speed.', 'Children prefer handwriting to typing.', 'Typing is now the more practical skill.', 'Schools lack space for handwriting lessons.'], answer: 'C' },
    { n: 3, text: 'What have researchers found about handwriting?', options: ['It has no measurable cognitive effect.', 'It is harmful for young children.', 'It should replace all typing instruction.', 'It may support memory and early literacy.'], answer: 'D' },
    { n: 4, text: 'What does this evidence complicate?', options: ['The assumption that handwriting is outdated', 'The need for typing lessons', 'The design of modern keyboards', 'The structure of school curricula'], answer: 'A' },
    { n: 5, text: 'What compromise do some educators favour?', options: ['Banning typing until age twelve', 'Treating handwriting as one tool among several', 'Removing typing from all schools', 'Teaching only cursive handwriting'], answer: 'B' },
  ]),
  test('cefr-c1-9', 'C1', 'Test 9', 'Cooling the Urban Heat Island', [
    'Cities are often several degrees warmer than surrounding rural areas, a phenomenon known as the urban heat island effect. Dark surfaces such as asphalt absorb heat during the day, while tall buildings can trap warm air and reduce airflow at street level.',
    'Addressing the problem is complicated by the fact that many effective solutions, such as planting trees or installing reflective roofing, require long-term investment and coordination across multiple property owners, while the benefits are often diffuse and difficult to attribute to any single intervention.',
    'Some cities have begun requiring reflective or vegetated roofing on new large buildings, while others fund public tree-planting programmes in neighbourhoods with the least existing shade, often the same areas facing the greatest financial constraints. Measuring success remains difficult, since temperature reduction depends on weather patterns that vary considerably from year to year.',
  ], [
    { n: 1, text: 'What is the urban heat island effect?', options: ['A tool for measuring rainfall', 'A policy for reducing traffic', 'Cities being warmer than surrounding rural areas', 'A type of renewable energy'], answer: 'C' },
    { n: 2, text: 'Why do tall buildings contribute to the effect?', options: ['They absorb more sunlight than roads.', 'They block all rainfall.', 'They require more energy to build.', 'They trap warm air and reduce airflow.'], answer: 'D' },
    { n: 3, text: 'What complicates addressing the problem?', options: ['Solutions require long-term investment and coordination.', 'No effective solutions currently exist.', 'Cities refuse to cooperate with each other.', 'The effect only lasts one season.'], answer: 'A' },
    { n: 4, text: 'Which neighbourhoods often receive tree-planting programmes?', options: ['Those with the most wealth', 'Those with the least existing shade', 'Those near rivers', 'Those with the newest buildings'], answer: 'B' },
    { n: 5, text: 'Why is measuring success difficult?', options: ['Cities refuse to share data.', 'No measurement tools exist.', 'Temperature reduction depends on variable weather patterns.', 'Trees take decades to grow.'], answer: 'C' },
  ]),
  test('cefr-c1-10', 'C1', 'Test 10', 'The Ethics of Nudging', [
    'Governments and organisations increasingly use “nudges” — subtle changes to how choices are presented — to encourage beneficial behaviour without restricting options. A classic example is placing healthier food at eye level in a cafeteria rather than banning less healthy alternatives.',
    'Supporters argue that nudges respect individual freedom, since people remain free to choose differently, while acknowledging that choices are never made in a neutral environment, as some arrangement of options is always present. Critics counter that nudges can be used manipulatively, particularly when the party designing the choice environment has interests that conflict with those of the person choosing.',
    'The ethical status of a nudge, many argue, depends less on the technique itself than on its transparency and purpose: a nudge designed openly to support a person’s own stated goals sits differently from one designed covertly to benefit the nudging organisation at the chooser’s expense.',
  ], [
    { n: 1, text: 'What is a nudge?', options: ['A law banning certain products', 'A financial penalty for bad choices', 'A public awareness campaign', 'A subtle change to how choices are presented'], answer: 'D' },
    { n: 2, text: 'Why do supporters say nudges respect freedom?', options: ['People remain free to choose differently.', 'Nudges remove all choices.', 'Nudges are always visible to everyone.', 'Nudges apply only to food choices.'], answer: 'A' },
    { n: 3, text: 'What do critics worry about?', options: ['Nudges being too expensive', 'Nudges being used manipulatively', 'Nudges requiring new laws', 'Nudges being ineffective'], answer: 'B' },
    { n: 4, text: 'What does the ethical status of a nudge depend on?', options: ['Whether it involves food', 'The cost of implementing it', 'Its transparency and purpose', 'Whether it is used by governments'], answer: 'C' },
    { n: 5, text: 'What distinguishes an ethical nudge from a manipulative one?', options: ['Whether it is designed by a government', 'Whether it involves food choices', 'Whether it is expensive to design', 'Whether it supports the chooser’s own goals'], answer: 'D' },
  ]),

  // ───────────────────────── C2 qo'shimcha testlar ─────────────────────────
  test('cefr-c2-6', 'C2', 'Test 6', 'The Paradox of Abundant Choice', [
    'Liberal societies have generally treated an expansion of available choice as self-evidently beneficial, assuming that more options allow individuals to better match outcomes to their preferences. Research in behavioural science complicates this assumption, suggesting that beyond a certain point, additional choice can increase anxiety and decrease satisfaction with whatever is eventually selected.',
    'This is not an argument for restricting choice by decree, which raises its own difficulties concerning who decides which options to remove and by what authority. It does, however, suggest that institutions might reasonably invest in curation — trusted defaults, intelligible categories, credible recommendations — without this being paternalistic in any objectionable sense.',
    'The deeper tension is between two defensible values: autonomy, which is served by keeping options open, and wellbeing, which may sometimes be served by narrowing them. Treating choice as an unqualified good obscures this tension rather than resolving it, and a more honest account of freedom would acknowledge that unlimited options can themselves become a kind of burden.',
  ], [
    { n: 1, text: 'What assumption have liberal societies generally made?', options: ['More choice is self-evidently beneficial.', 'Choice should always be restricted.', 'Preferences cannot be measured.', 'Institutions should never offer defaults.'], answer: 'A' },
    { n: 2, text: 'What does behavioural research suggest?', options: ['Choice always increases satisfaction.', 'Additional choice can increase anxiety.', 'People prefer fewer than three options.', 'Choice has no psychological effect.'], answer: 'B' },
    { n: 3, text: 'What problem does restricting choice by decree raise?', options: ['It is always illegal', 'It increases anxiety immediately', 'Who decides which options to remove', 'It has no practical difficulties'], answer: 'C' },
    { n: 4, text: 'What might institutions reasonably invest in instead?', options: ['Removing all options entirely', 'Ignoring individual preferences', 'Unlimited unfiltered choice', 'Curation, such as trusted defaults'], answer: 'D' },
    { n: 5, text: 'What is the deeper tension described?', options: ['Between autonomy and wellbeing', 'Between cost and quality', 'Between tradition and technology', 'Between government and business'], answer: 'A' },
  ]),
  test('cefr-c2-7', 'C2', 'Test 7', 'Epistemic Humility in Public Communication', [
    'Public communicators of science and policy face a persistent dilemma: excessive hedging can be mistaken for weakness or incompetence, while excessive confidence can misrepresent genuine uncertainty and erode trust once that uncertainty becomes apparent. Neither failure mode is merely cosmetic; each carries distinct social costs.',
    'Epistemic humility, properly understood, is not equivalent to indecision. A communicator can state a considered position clearly while still signalling the conditions under which that position might change, which requires distinguishing confidence in a conclusion from confidence in its permanence.',
    'This distinction is difficult to sustain in media environments that reward simple, stable narratives over provisional ones. The incentive, often unspoken, is to resolve ambiguity for an audience rather than to represent it faithfully, which can gradually erode the very practice of judgment under uncertainty that responsible communication is meant to model.',
  ], [
    { n: 1, text: 'What dilemma do public communicators face?', options: ['They must always choose silence over speech.', 'Hedging risks seeming weak, confidence risks misrepresenting uncertainty.', 'Audiences reject all scientific claims.', 'Confidence always improves trust.'], answer: 'B' },
    { n: 2, text: 'What is epistemic humility NOT equivalent to?', options: ['Clarity', 'Confidence in a conclusion', 'Indecision', 'Scientific accuracy'], answer: 'C' },
    { n: 3, text: 'What distinction does the writer emphasise?', options: ['Science versus policy', 'Media versus academia', 'Honesty versus politeness', 'Confidence in a conclusion versus confidence in its permanence'], answer: 'D' },
    { n: 4, text: 'What do media environments often reward?', options: ['Simple, stable narratives', 'Provisional, uncertain claims', 'Long technical explanations', 'Silence from experts'], answer: 'A' },
    { n: 5, text: 'What can this incentive gradually erode?', options: ['Public interest in science', 'The practice of judgment under uncertainty', 'The accuracy of raw data', 'Government funding for research'], answer: 'B' },
  ]),
  test('cefr-c2-8', 'C2', 'Test 8', 'Silence as a Commodity', [
    'As ambient noise has become a near-constant feature of urban life, silence itself has acquired a paradoxical market value: luxury retreats, noise-cancelling technology and premium “quiet” transport options are marketed explicitly on the basis of acoustic scarcity.',
    'This commodification raises a distributional question rarely addressed in discussions of noise pollution: if quiet becomes something purchased rather than something ambient, access to it will track existing patterns of wealth, meaning that those already most burdened by environmental noise are least able to escape it.',
    'Framing silence purely as a private good obscures its character as a shared environmental resource, comparable in some respects to clean air. A policy response centred only on individual purchasing power would treat a collective harm as a matter of personal preference, leaving the underlying inequity largely untouched.',
  ], [
    { n: 1, text: 'What paradoxical value has silence acquired?', options: ['No value at all in modern economies', 'A purely symbolic, non-commercial value', 'A market value based on acoustic scarcity', 'A value only in rural areas'], answer: 'C' },
    { n: 2, text: 'What distributional question does commodification raise?', options: ['Whether silence can be measured accurately', 'Whether cities should ban all noise', 'Whether technology can eliminate noise entirely', 'Whether access to quiet will track existing wealth'], answer: 'D' },
    { n: 3, text: 'Who is least able to escape noise, according to the text?', options: ['Those already most burdened by it', 'Those living in rural areas', 'Those who dislike silence', 'Those working in technology'], answer: 'A' },
    { n: 4, text: 'What does framing silence as a private good obscure?', options: ['Its market price', 'Its character as a shared environmental resource', 'Its scientific definition', 'Its historical origins'], answer: 'B' },
    { n: 5, text: 'What would a policy based only on purchasing power fail to address?', options: ['The cost of noise-cancelling technology', 'The design of quiet transport', 'The underlying inequity of noise exposure', 'The marketing of luxury retreats'], answer: 'C' },
  ]),
  test('cefr-c2-9', 'C2', 'Test 9', 'Narrative and the Construction of Self', [
    'Psychologists increasingly describe personal identity not as a fixed essence to be discovered but as a narrative continually constructed and revised, in which past events are selected, ordered and interpreted to produce a coherent sense of who one is.',
    'This view has clinical implications: therapeutic approaches that help individuals reframe a difficult period as formative rather than purely damaging are not simply offering comforting reinterpretation, but altering the narrative structure through which that period is integrated into an ongoing identity.',
    'A difficulty arises when this flexibility is treated as limitless. Narrative coherence is constrained by events that genuinely occurred and by a community’s shared sense of what interpretations remain plausible; a self-narrative entirely detached from verifiable experience risks sliding from adaptive reframing into something closer to self-deception.',
  ], [
    { n: 1, text: 'How do psychologists increasingly describe personal identity?', options: ['As a fixed essence discovered early in life', 'As something entirely determined by genetics', 'As irrelevant to psychological wellbeing', 'As a narrative continually constructed and revised'], answer: 'D' },
    { n: 2, text: 'What do certain therapeutic approaches do?', options: ['Alter the narrative structure of a difficult period', 'Remove all memory of difficult events', 'Ignore past experiences entirely', 'Replace therapy with medication'], answer: 'A' },
    { n: 3, text: 'What difficulty arises from this view?', options: ['Narratives can never be revised.', 'Narrative flexibility might be treated as limitless.', 'Therapy becomes impossible.', 'Identity becomes entirely fixed.'], answer: 'B' },
    { n: 4, text: 'What constrains narrative coherence?', options: ['Only an individual’s private imagination', 'Legal regulations on therapy', 'Events that genuinely occurred and community plausibility', 'The length of a person’s life'], answer: 'C' },
    { n: 5, text: 'What risk does the writer identify?', options: ['Therapy becoming too expensive', 'Memory loss from overuse', 'Narratives becoming too short', 'Reframing sliding into self-deception'], answer: 'D' },
  ]),
  test('cefr-c2-10', 'C2', 'Test 10', 'Measuring What Matters', [
    'Attempts to quantify wellbeing — through indices combining health, income, social trust and other factors — respond to a legitimate dissatisfaction with GDP as a measure of social progress. Yet the act of quantification carries its own distortions, since whatever is left out of an index tends to receive less attention from policymakers who are, understandably, drawn to what can be measured and compared.',
    'A wellbeing index is not a neutral mirror of social conditions but an argument, embedded in its choice of components and weightings, about what a good life consists of. Treating its output as objective fact rather than as a contestable judgment risks closing down precisely the public debate that such indices were meant to inform.',
    'None of this implies that quantification should be abandoned; qualitative judgment alone is vulnerable to its own biases and is harder to hold accountable across time. The more defensible position is to treat any single index as one input among several, open to revision as the values it encodes are publicly examined and, where necessary, contested.',
  ], [
    { n: 1, text: 'What dissatisfaction do wellbeing indices respond to?', options: ['Dissatisfaction with GDP as a measure of progress', 'Dissatisfaction with income taxes', 'Dissatisfaction with healthcare systems', 'Dissatisfaction with political parties'], answer: 'A' },
    { n: 2, text: 'What distortion does quantification introduce?', options: ['All factors receive equal attention automatically.', 'What is left out receives less policy attention.', 'Indices eliminate political debate entirely.', 'GDP becomes more accurate as a result.'], answer: 'B' },
    { n: 3, text: 'What is a wellbeing index, according to the writer?', options: ['A neutral mirror of social conditions', 'A purely mathematical formula', 'An argument about what a good life consists of', 'An outdated measurement tool'], answer: 'C' },
    { n: 4, text: 'What risk arises from treating an index as objective fact?', options: ['Making GDP irrelevant immediately', 'Increasing political instability', 'Removing the need for policy entirely', 'Closing down public debate about its values'], answer: 'D' },
    { n: 5, text: 'What is the writer’s more defensible position?', options: ['Treating any index as one input among several', 'Abandoning quantification completely', 'Relying only on qualitative judgment', 'Accepting one index as permanently correct'], answer: 'A' },
  ]),
]

export default tests
