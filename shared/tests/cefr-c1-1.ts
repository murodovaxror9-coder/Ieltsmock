import type { MockTest } from '../types'

const test: MockTest = {
  id: 'cefr-c1-1', exam: 'CEFR', title: 'CEFR C1 Reading — Test 1',
  description: 'C1 daraja uchun ilmiy aloqa va shahar daraxtlari mavzusida 12 ta savol.', durationMin: 40, level: 'C1',
  parts: [
    { id: 'c1-1', title: 'Part 1', passage: { title: 'When Experts Disagree', paragraphs: [
      { label: '1', text: 'Public discussion often treats disagreement between experts as evidence that nobody knows anything. In reality, disagreement may indicate that researchers are working at the edge of knowledge, where the available evidence can support more than one interpretation.' },
      { label: '2', text: 'The difficulty is that uncertainty is easily confused with ignorance. A climate scientist who gives a range of possible outcomes is not making a weaker claim than someone who offers a single number. The range may be a more honest description of what the evidence can justify.' },
      { label: '3', text: 'Good communication therefore requires more than simplifying technical language. It requires explaining which parts of a conclusion are well established, which depend on assumptions, and what new evidence would change the assessment. Without that context, a cautious statement can appear evasive while an overconfident statement sounds persuasive.' },
    ] }, groups: [{ type: 'matching', heading: 'Questions 1–3', instruction: 'Choose the best heading for each paragraph. There is ONE extra heading.', optionsTitle: 'Headings', options: [
      { key: 'A', text: 'Why cautious language may be misunderstood' }, { key: 'B', text: 'Disagreement as a feature of research' }, { key: 'C', text: 'The need to remove technical terms' }, { key: 'D', text: 'Distinguishing uncertainty from ignorance' },
    ], questions: [{ n: 1, text: 'Paragraph 1', answer: 'B' }, { n: 2, text: 'Paragraph 2', answer: 'D' }, { n: 3, text: 'Paragraph 3', answer: 'A' }] }] },
    { id: 'c1-2', title: 'Part 2', passage: { title: 'The Urban Forest', paragraphs: [
      { text: 'City trees are commonly valued for shade and appearance, but their less visible contribution is often more significant. Leaves intercept rainfall, roots slow the movement of water and vegetation can reduce the temperature of paved streets. These effects can lower pressure on drainage systems during intense storms.' },
      { text: 'Planting trees, however, is not automatically an environmental success. A species chosen for rapid growth may require large quantities of water, while roots can damage pavements if there is insufficient space. Urban forestry is therefore a design problem: planners must match each tree to its soil, climate and surrounding infrastructure.' },
      { text: 'The benefits are also distributed unevenly. Wealthier neighbourhoods frequently have older, larger trees, whereas hotter districts may have little canopy. If planting programmes are planned only around existing parks, they can reinforce this inequality. A fair policy begins by measuring where heat and limited shade affect residents most.' },
    ] }, groups: [{ type: 'mcq', heading: 'Questions 4–8', instruction: 'Choose the correct answer, A, B, C or D.', questions: [
      { n: 4, text: 'What hidden benefit of trees is emphasised?', options: ['They make streets more attractive.', 'They help manage rainwater.', 'They grow quickly in cities.', 'They reduce the need for parks.'], answer: 'B' }, { n: 5, text: 'Why can choosing a tree species be difficult?', options: ['All species grow too slowly.', 'Trees cannot survive near roads.', 'Different trees have different demands.', 'Planners prefer paved streets.'], answer: 'C' }, { n: 6, text: 'What does the phrase “a design problem” suggest?', options: ['Planting requires local planning.', 'Trees should be removed from cities.', 'Urban forestry is mainly decorative.', 'Only engineers can plant trees.'], answer: 'A' }, { n: 7, text: 'Where are older trees more common?', options: ['near drainage systems', 'in hotter districts', 'in wealthier neighbourhoods', 'around new roads'], answer: 'C' }, { n: 8, text: 'What should a fair programme measure first?', options: ['the price of young trees', 'areas most affected by heat', 'the age of every park', 'the number of paved roads'], answer: 'B' },
    ] }, { type: 'gap', heading: 'Questions 9–12', instruction: 'Complete the summary with ONE word from the text.', title: 'Urban trees', content: 'Tree leaves and {{9}} can slow rainwater. A fast-growing species may need much {{10}}. Planners must consider soil, climate and nearby {{11}}. Fair planting should focus on districts with high heat and little {{12}}.', answers: { 9: ['roots'], 10: ['water'], 11: ['infrastructure'], 12: ['canopy', 'shade'] } } ] },
  ],
}

export default test
