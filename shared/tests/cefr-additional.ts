import type { MockTest } from '../types'

const test = (
  id: string,
  level: 'B1' | 'B2' | 'C1' | 'C2',
  title: string,
  passageTitle: string,
  paragraphs: string[],
  questions: { n: number; text: string; options: string[]; answer: string }[],
): MockTest => ({
  id,
  exam: 'CEFR',
  title: `CEFR ${level} Reading — ${title}`,
  description: `${level} daraja uchun reading mashqi: ${passageTitle}.`,
  durationMin: level === 'B1' ? 25 : level === 'B2' ? 30 : level === 'C1' ? 35 : 40,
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
]

export default tests
