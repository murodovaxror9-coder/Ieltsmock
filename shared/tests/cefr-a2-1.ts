import type { MockTest } from '../types'

const test: MockTest = {
  id: 'cefr-a2-1',
  exam: 'CEFR',
  title: 'CEFR A2 Reading — Test 1',
  description: 'A2 daraja uchun kundalik hayotga oid ikki reading va 12 ta savol.',
  durationMin: 25,
  level: 'A2',
  parts: [
    {
      id: 'a2-1',
      title: 'Part 1',
      passage: {
        title: 'A New Job at the Café',
        paragraphs: [
          { label: '1', text: 'Last month, Maria started a new job at a small café near the train station. She works from Monday to Friday, from seven in the morning until three in the afternoon. Her main job is to take orders and make coffee, but she also helps to clean the tables.' },
          { label: '2', text: 'Maria likes the job because she meets many interesting people. The café is busiest between eight and nine o’clock, when people buy breakfast before work. At lunchtime, students often come in for soup or sandwiches. Maria is learning the names of the regular customers.' },
          { label: '3', text: 'The café closes at four o’clock, but Maria usually stays for another twenty minutes. She counts the money with her manager and writes a list of things they need to buy. On Fridays, she takes home a free cake because the café cannot sell it the next day.' },
        ],
      },
      groups: [
        {
          type: 'tfng',
          heading: 'Questions 1–6',
          instruction: 'Do the statements agree with the text? Choose TRUE, FALSE or NOT GIVEN.',
          questions: [
            { n: 1, text: 'Maria works at a café near a station.', answer: 'TRUE' },
            { n: 2, text: 'She works at weekends.', answer: 'FALSE' },
            { n: 3, text: 'The café is busiest in the morning.', answer: 'TRUE' },
            { n: 4, text: 'Most lunchtime customers are office workers.', answer: 'NOT GIVEN' },
            { n: 5, text: 'Maria knows the names of some customers.', answer: 'TRUE' },
            { n: 6, text: 'Maria takes home bread on Fridays.', answer: 'FALSE' },
          ],
        },
      ],
    },
    {
      id: 'a2-2',
      title: 'Part 2',
      passage: {
        title: 'The Green Street Market',
        paragraphs: [
          { text: 'The Green Street Market takes place every Saturday in the town square. Local farmers sell fruit, vegetables, eggs and honey. There are also stalls with bread, cheese and homemade cakes. The market opens at eight o’clock and finishes at two.' },
          { text: 'Many people walk or cycle to the market because parking in the square is difficult. A small bus stops outside the library, five minutes from the market. Visitors can pay with cash at most stalls, but some sellers now accept cards.' },
          { text: 'The market is more than a place to buy food. A children’s music group plays at ten o’clock, and a different local charity has a stall each week. In winter, the market moves into the community hall next to the square.' },
        ],
      },
      groups: [
        {
          type: 'mcq',
          heading: 'Questions 7–12',
          instruction: 'Read the text and choose the correct answer, A, B or C.',
          questions: [
            { n: 7, text: 'When does the market open?', options: ['7 a.m.', '8 a.m.', '10 a.m.'], answer: 'B' },
            { n: 8, text: 'What can people buy at the market?', options: ['clothes', 'train tickets', 'cheese'], answer: 'C' },
            { n: 9, text: 'Why do many people walk to the market?', options: ['The square has little parking.', 'The market is outside town.', 'The bus is expensive.'], answer: 'A' },
            { n: 10, text: 'Where does the bus stop?', options: ['at the station', 'outside the library', 'next to the community hall'], answer: 'B' },
            { n: 11, text: 'What happens at ten o’clock?', options: ['A charity opens.', 'The market closes.', 'Children play music.'], answer: 'C' },
            { n: 12, text: 'Where is the market in winter?', options: ['in the library', 'in the community hall', 'in a farmer’s house'], answer: 'B' },
          ],
        },
      ],
    },
  ],
}

export default test
