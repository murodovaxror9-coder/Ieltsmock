import type { MockTest } from '../types'

const test: MockTest = {
  id: 'cefr-b1-1',
  exam: 'CEFR',
  title: 'CEFR B1 Reading — Test 1',
  description: 'B1 daraja uchun sayohat va jamoat loyihalari haqida 12 ta savol.',
  durationMin: 30,
  level: 'B1',
  parts: [
    {
      id: 'b1-1',
      title: 'Part 1',
      passage: {
        title: 'A Week Without a Car',
        paragraphs: [
          { label: '1', text: 'When the city council announced a car-free week, many residents expected serious problems. The main road through the centre would be closed to private cars, although buses, bicycles and emergency vehicles could still use it. Shop owners worried that customers would stay away.' },
          { label: '2', text: 'The first two days were quieter than usual, but the city quickly adapted. The council added temporary bus stops and opened three free bicycle stations. Local restaurants put tables outside, and musicians performed in the street. Several shops reported that people spent more time looking at their products because the pavements were less crowded.' },
          { label: '3', text: 'A survey at the end of the week showed mixed feelings. Older residents found the extra walking difficult, while families with children enjoyed the safer streets. Most people supported repeating the event once a year, but fewer wanted a permanent closure. The council said it would study the results before making a decision.' },
        ],
      },
      groups: [
        {
          type: 'matching',
          heading: 'Questions 1–3',
          instruction: 'Choose the correct heading for each paragraph. There is ONE extra heading.',
          optionsTitle: 'Headings',
          options: [
            { key: 'A', text: 'Different opinions about the future' },
            { key: 'B', text: 'The city finds new ways to work' },
            { key: 'C', text: 'Fears before the project began' },
            { key: 'D', text: 'A successful international competition' },
          ],
          questions: [
            { n: 1, text: 'Paragraph 1', answer: 'C' },
            { n: 2, text: 'Paragraph 2', answer: 'B' },
            { n: 3, text: 'Paragraph 3', answer: 'A' },
          ],
        },
      ],
    },
    {
      id: 'b1-2',
      title: 'Part 2',
      passage: {
        title: 'Learning from a Community Garden',
        paragraphs: [
          { text: 'Five years ago, an empty piece of land behind the Northside flats was full of rubbish. A group of neighbours asked the local council if they could turn it into a garden. The council agreed, but only if the residents managed the project themselves.' },
          { text: 'Today, the garden has twenty small plots. Families grow tomatoes, herbs and flowers, and volunteers share tools in a locked shed. On Saturday mornings, experienced gardeners show beginners how to prepare the soil. Children have their own small area, where they learn about insects and food.' },
          { text: 'The garden has changed more than the appearance of the neighbourhood. Residents who rarely spoke before now meet every week. Some people say the fresh vegetables save money, while others value the quiet place to relax. The group is now collecting money for a rainwater tank so that it can use less water from the public supply.' },
        ],
      },
      groups: [
        {
          type: 'mcq',
          heading: 'Questions 4–8',
          instruction: 'Choose the correct answer, A, B, C or D.',
          questions: [
            { n: 4, text: 'Why did the council agree to the garden?', options: ['Residents promised to run it.', 'A school paid for it.', 'The land was already clean.', 'A shop needed vegetables.'], answer: 'A' },
            { n: 5, text: 'What can volunteers find in the shed?', options: ['books', 'shared tools', 'children’s bicycles', 'rainwater tanks'], answer: 'B' },
            { n: 6, text: 'Who teaches beginners on Saturday mornings?', options: ['local children', 'council workers', 'experienced gardeners', 'shop owners'], answer: 'C' },
            { n: 7, text: 'What do some residents like about the garden?', options: ['It is a quiet place.', 'It has free parking.', 'It is open at night.', 'It sells flowers.'], answer: 'A' },
            { n: 8, text: 'What is the group planning to buy?', options: ['new plots', 'a rainwater tank', 'a locked gate', 'more land'], answer: 'B' },
          ],
        },
        {
          type: 'gap',
          heading: 'Questions 9–12',
          instruction: 'Complete the notes. Use ONE word from the text for each answer.',
          title: 'Northside Community Garden',
          content: 'The garden was created on land that used to contain {{9}}. There are now {{10}} small plots. Children learn about insects and {{11}}. The group wants to collect rainwater to use less water from the public {{12}}.',
          answers: { 9: ['rubbish'], 10: ['twenty', '20'], 11: ['food'], 12: ['supply'] },
        },
      ],
    },
  ],
}

export default test
