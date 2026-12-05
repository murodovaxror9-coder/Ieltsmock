import type { MockTest } from '../types'

const test: MockTest = {
  id: 'cefr-b2-1',
  exam: 'CEFR',
  title: 'CEFR B2 Reading — Test 1',
  description: 'B2 daraja uchun texnologiya va shahar transporti haqida 12 ta savol.',
  durationMin: 35,
  level: 'B2',
  parts: [
    {
      id: 'b2-1', title: 'Part 1',
      passage: { title: 'The Repair Café Movement', paragraphs: [
        { label: '1', text: 'Repair cafés began in the Netherlands in 2009, when a designer invited people to bring broken household objects to a public meeting. Instead of throwing things away, visitors worked with volunteers to repair lamps, radios and clothes. The idea soon spread to other countries.' },
        { label: '2', text: 'Supporters argue that repair cafés offer more than a free service. They give people practical skills and create opportunities for neighbours to meet. A visitor who learns to replace a bicycle brake may later help someone else. In this way, knowledge circulates through the community rather than remaining with specialists.' },
        { label: '3', text: 'The movement also challenges the assumption that a new product is always better. Modern devices can be difficult to open and may contain parts that are impossible to replace. Some repair groups therefore campaign for a legal “right to repair”, which would require manufacturers to provide spare parts and instructions for a reasonable period.' },
      ] },
      groups: [{ type: 'matching', heading: 'Questions 1–3', instruction: 'Choose the correct heading for each paragraph. There is ONE extra heading.', optionsTitle: 'Headings', options: [
        { key: 'A', text: 'A demand for changes in manufacturing' }, { key: 'B', text: 'The first meeting and its rapid success' }, { key: 'C', text: 'Skills and relationships as a result' }, { key: 'D', text: 'Why volunteers need professional training' },
      ], questions: [{ n: 1, text: 'Paragraph 1', answer: 'B' }, { n: 2, text: 'Paragraph 2', answer: 'C' }, { n: 3, text: 'Paragraph 3', answer: 'A' }] }],
    },
    {
      id: 'b2-2', title: 'Part 2',
      passage: { title: 'Designing Better Bus Networks', paragraphs: [
        { text: 'When a city wants to improve public transport, it often begins by adding more buses. Yet research into passenger behaviour suggests that frequency is only one part of the problem. If routes are confusing or buses arrive at unpredictable times, even a frequent service may feel unreliable.' },
        { text: 'One solution is to create a small number of simple routes that run often, with easy connections between them. This can mean that some passengers need to change buses, but the total journey may become shorter because they do not wait as long. Clear maps and real-time information are essential to make the system understandable.' },
        { text: 'Technology can help, but it cannot replace careful planning. A mobile application is useful for passengers who own smartphones, while older people or visitors may depend on signs at the bus stop. Successful systems therefore provide the same information in several formats and consult passengers before changing routes.' },
      ] },
      groups: [
        { type: 'mcq', heading: 'Questions 4–8', instruction: 'Choose the correct answer, A, B, C or D.', questions: [
          { n: 4, text: 'What is the main point of the first paragraph?', options: ['More buses always solve transport problems.', 'Passenger confidence depends on several factors.', 'Most passengers dislike frequent buses.', 'Cities should remove confusing routes.'], answer: 'B' },
          { n: 5, text: 'What may happen when simple routes are introduced?', options: ['Passengers may change buses.', 'Journeys always become longer.', 'Buses stop less often.', 'Maps become unnecessary.'], answer: 'A' },
          { n: 6, text: 'Why are real-time updates useful?', options: ['They replace bus drivers.', 'They make routes free.', 'They reduce uncertainty.', 'They remove the need for signs.'], answer: 'C' },
          { n: 7, text: 'What limitation of apps does the writer mention?', options: ['They are expensive for cities.', 'Not everyone uses a smartphone.', 'They cannot show bus routes.', 'Visitors do not understand maps.'], answer: 'B' },
          { n: 8, text: 'What should transport authorities do before changing routes?', options: ['Ask passengers for views.', 'Buy more phones.', 'Close bus stops.', 'Increase ticket prices.'], answer: 'A' },
        ] },
        { type: 'tfng', heading: 'Questions 9–12', instruction: 'Choose TRUE, FALSE or NOT GIVEN.', questions: [
          { n: 9, text: 'A frequent bus service is always reliable.', answer: 'FALSE' }, { n: 10, text: 'Some passengers may accept a change of bus if they wait less.', answer: 'TRUE' }, { n: 11, text: 'The research was carried out in one particular city.', answer: 'NOT GIVEN' }, { n: 12, text: 'Bus-stop signs are useful only for older people.', answer: 'FALSE' },
        ] },
      ],
    },
  ],
}

export default test
