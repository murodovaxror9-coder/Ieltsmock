import type { MockTest } from '../types'

const test: MockTest = {
  id: 'cefr-c2-1', exam: 'CEFR', title: 'CEFR C2 Reading — Test 1',
  description: 'C2 daraja uchun murakkab argumentativ matn va analitik savollar.', durationMin: 45, level: 'C2',
  parts: [
    { id: 'c2-1', title: 'Part 1', passage: { title: 'The Value of Slow Knowledge', paragraphs: [
      { label: '1', text: 'The modern ideal of access imagines knowledge as a frictionless resource: searchable, instantly retrievable and detached from the circumstances in which it was produced. This ideal is useful, but it can also obscure the difference between finding information and understanding it. A result that appears in seconds may still require years of context before it can be interpreted responsibly.' },
      { label: '2', text: 'Slow knowledge is not simply knowledge acquired slowly. It is knowledge whose reliability has been tested through comparison, revision and attention to exceptions. In an archive, for example, a document’s silence may be as revealing as its statement, but only to a reader who knows what the document was designed to record and what it was never intended to capture.' },
      { label: '3', text: 'This does not make speed the enemy of scholarship. Digital tools can expose patterns that would otherwise remain invisible, and rapid collaboration can correct errors quickly. The danger arises when the speed of discovery is mistaken for the speed of comprehension, or when a convenient summary replaces the work of examining competing explanations.' },
      { label: '4', text: 'Education therefore has a difficult dual task. It must teach learners to locate relevant material efficiently while also making them comfortable with temporary uncertainty. The mature researcher is not the person who never hesitates, but the person who can explain what is known, what is inferred and what remains genuinely unresolved.' },
    ] }, groups: [{ type: 'matching', heading: 'Questions 1–4', instruction: 'Choose the best heading for each paragraph. There are TWO extra headings.', optionsTitle: 'Headings', options: [
      { key: 'A', text: 'The limits of immediate access' }, { key: 'B', text: 'A definition based on scrutiny' }, { key: 'C', text: 'Why digital research should be abandoned' }, { key: 'D', text: 'A balanced relationship with speed' }, { key: 'E', text: 'The qualities of a mature researcher' }, { key: 'F', text: 'The financial cost of archives' },
    ], questions: [{ n: 1, text: 'Paragraph 1', answer: 'A' }, { n: 2, text: 'Paragraph 2', answer: 'B' }, { n: 3, text: 'Paragraph 3', answer: 'D' }, { n: 4, text: 'Paragraph 4', answer: 'E' }] }] },
    { id: 'c2-2', title: 'Part 2', passage: { title: 'Reading critically', paragraphs: [
      { text: 'The writer distinguishes between locating information and understanding it. According to the text, search technology is valuable because it can {{5}} patterns, but users must still compare explanations and examine the {{6}} of a source. Education should combine efficient research with comfort with temporary {{7}}. A strong researcher separates evidence from {{8}} and identifies what is unresolved.' },
    ] }, groups: [{ type: 'gap', heading: 'Questions 5–8', instruction: 'Complete the summary with ONE word from the text.', title: 'Summary', content: 'Search technology can {{5}} patterns. Researchers should examine the {{6}} of a source. Learners should tolerate temporary {{7}}. A mature researcher separates evidence from what is {{8}}.', answers: { 5: ['expose'], 6: ['context'], 7: ['uncertainty'], 8: ['inferred'] } }] },
  ],
}

export default test
