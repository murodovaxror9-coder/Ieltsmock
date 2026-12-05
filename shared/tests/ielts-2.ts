import type { MockTest } from '../types'

const test: MockTest = {
  id: 'ielts-2', exam: 'IELTS', title: 'IELTS Academic Reading — Test 2',
  description: 'Academic reading practice: the changing role of public libraries.', durationMin: 60,
  parts: [
    { id: 'p1', title: 'Reading Passage 1', passage: { title: 'Libraries Beyond Books', paragraphs: [
      { label: 'A', text: 'For centuries, libraries were primarily places where printed materials were collected, protected and lent to readers. Their buildings often reflected this purpose: shelves dominated the interior, while silence was treated as a condition for concentration. The arrival of digital media seemed to challenge the institution itself, since information could now be accessed without entering a library.' },
      { label: 'B', text: 'Many libraries responded by broadening their services rather than abandoning their traditional role. They provide internet access, support people completing online forms and offer instruction in digital skills. In communities where a reliable connection is expensive or unavailable, a library computer may be a practical necessity rather than a convenience.' },
      { label: 'C', text: 'The change has affected the design of library buildings. Quiet reading rooms still exist, but they may sit beside recording studios, meeting rooms and workshops with tools for making objects. This mixture can create tension: activities that attract new visitors may also produce noise. Successful libraries manage the tension by giving different activities clearly defined spaces.' },
      { label: 'D', text: 'Libraries have also become important social institutions. Language conversation groups, job clubs and children’s activities help residents meet people outside their usual circles. Their value is difficult to measure in the same way as the number of books borrowed, yet these encounters can strengthen trust and reduce isolation.' },
      { label: 'E', text: 'The future of libraries will not be secured by technology alone. A fast internet connection cannot decide which local history deserves preservation or how a public space should be shared. Those decisions require librarians to understand the needs of their communities and to explain why publicly funded access to knowledge remains worthwhile.' },
    ] }, groups: [{ type: 'matching', heading: 'Questions 1–5', instruction: 'Choose the correct heading for each paragraph. There are TWO extra headings.', optionsTitle: 'Headings', options: [
      { key: 'i', text: 'A service that helps people take part in modern life' }, { key: 'ii', text: 'The original purpose of the institution' }, { key: 'iii', text: 'A problem caused by new activities' }, { key: 'iv', text: 'The social value of bringing people together' }, { key: 'v', text: 'Why technology is not enough' }, { key: 'vi', text: 'A decline in the popularity of reading' }, { key: 'vii', text: 'A solution that removes the need for staff' },
    ], questions: [{ n: 1, text: 'Paragraph A', answer: 'ii' }, { n: 2, text: 'Paragraph B', answer: 'i' }, { n: 3, text: 'Paragraph C', answer: 'iii' }, { n: 4, text: 'Paragraph D', answer: 'iv' }, { n: 5, text: 'Paragraph E', answer: 'v' }] }] },
    { id: 'p2', title: 'Reading Passage 2', passage: { title: 'Libraries and their users', paragraphs: [
      { text: 'Complete the notes below. Choose NO MORE THAN TWO WORDS from the passage for each answer.' },
      { label: '1', text: 'Modern libraries offer internet access and help with online {{6}}. New buildings may include recording studios and practical {{7}}. Because activities can create {{8}}, different uses need separate spaces. Libraries support social contact through language groups and {{9}} clubs. Their future depends on understanding local {{10}}, not on technology by itself.' },
    ] }, groups: [{ type: 'gap', heading: 'Questions 6–10', instruction: 'Complete the notes. Use NO MORE THAN TWO WORDS from the passage.', title: 'The changing library', content: 'Libraries help people with online {{6}}. New spaces may include practical {{7}}. Activities can create {{8}}. Job and language groups encourage social {{9}}. Librarians need to understand community {{10}}.', answers: { 6: ['forms'], 7: ['workshops'], 8: ['noise'], 9: ['contact'], 10: ['needs'] } }] },
  ],
}

export default test
