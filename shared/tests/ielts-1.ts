import type { MockTest } from '../types'

const ielts1: MockTest = {
  id: 'ielts-academic-1',
  exam: 'IELTS',
  title: 'IELTS Academic Reading — Test 1',
  description: '3 ta passage, 40 ta savol. TFNG, headings, MCQ, gap-fill, matching.',
  durationMin: 60,
  parts: [
    // ───────────────────────── PASSAGE 1 ─────────────────────────
    {
      id: 'p1',
      title: 'Passage 1',
      passage: {
        title: 'Farming Upwards',
        subtitle: 'Can vertical farms change the way cities feed themselves?',
        paragraphs: [
          {
            text: 'In a converted warehouse on the outskirts of Copenhagen, lettuce grows in towers fourteen layers high. There is no soil, no sunlight and, apart from the low hum of ventilation fans, almost no sound. The plants sit in trays through which a thin film of nutrient-rich water flows, while strips of pink-violet LEDs hang a few centimetres above their leaves. This is vertical farming, an approach to agriculture that its supporters believe could transform how cities feed themselves.',
          },
          {
            text: 'The idea is not new. In 1999, Dickson Despommier, a professor of public health at Columbia University, set his students the task of designing a farm that could feed the population of Manhattan. The class concluded that rooftop gardens alone would supply only a tiny fraction of the food required, and so they began to imagine growing crops inside multi-storey buildings. Despommier spent the following decade promoting the concept, but it was only when the price of LED lighting fell sharply in the 2010s that commercial vertical farms became financially realistic.',
          },
          {
            text: 'The advantages claimed for the method are considerable. Because conditions indoors are controlled precisely, crops can be harvested all year round regardless of the weather outside. Growers report using up to 95 per cent less water than conventional fields, since the water that is not absorbed by the plants is collected and recycled. Pesticides are rarely necessary, as insects find it difficult to enter a sealed building. And because farms can be located close to the shops and restaurants they supply, food travels a much shorter distance, arriving fresher and with less waste.',
          },
          {
            text: 'Yet the industry has suffered a series of high-profile failures. Several well-funded companies in Europe and North America have closed in recent years, defeated chiefly by the cost of electricity. Plants that would normally receive sunlight for free must instead be lit artificially for up to eighteen hours a day, and the buildings must also be cooled, because the lamps produce a great deal of heat. When energy prices rose steeply in 2022, many operators found that they were losing money on every crop they sold.',
          },
          {
            text: 'There are also limits to what can be grown. Leafy greens and herbs are well suited to vertical farms: they grow quickly, are light, and command a high price relative to their size. Staple crops such as wheat and rice, by contrast, need large amounts of light and space and are sold cheaply, which makes them uneconomic to produce indoors. Critics therefore argue that vertical farming will remain a niche activity, supplying salads to wealthy city-dwellers rather than solving the problem of global food security.',
          },
          {
            text: "Supporters accept some of these criticisms but remain optimistic. Engineers are developing lamps that convert a greater share of electricity into the specific wavelengths plants use, and some farms now run entirely on renewable power from wind or solar sources. Others are experimenting with strawberries and even small fruit trees. As one grower put it, 'The first cars were slower than horses. Nobody judges a technology by its first ten years.'",
          },
        ],
      },
      groups: [
        {
          type: 'tfng',
          heading: 'Questions 1–7',
          instruction:
            'Do the following statements agree with the information given in Reading Passage 1? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.',
          questions: [
            { n: 1, text: 'The farm in Copenhagen uses natural light as well as artificial light.', answer: 'FALSE' },
            { n: 2, text: "Despommier's students believed rooftop gardens could provide most of Manhattan's food.", answer: 'FALSE' },
            { n: 3, text: 'Despommier was the first person to grow crops commercially in a multi-storey building.', answer: 'NOT GIVEN' },
            { n: 4, text: 'Water that plants do not use is reused in vertical farms.', answer: 'TRUE' },
            { n: 5, text: 'Food from vertical farms is usually cheaper than food from conventional farms.', answer: 'NOT GIVEN' },
            { n: 6, text: 'The main reason several vertical farming companies closed was the cost of electricity.', answer: 'TRUE' },
            { n: 7, text: 'The lamps used in vertical farms add to the need for cooling.', answer: 'TRUE' },
          ],
        },
        {
          type: 'gap',
          heading: 'Questions 8–13',
          instruction: 'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
          title: 'Vertical farming: key points',
          content:
            '• Commercial farms became realistic after a fall in the price of {{8}} lighting.\n• Crops can be harvested all through the {{9}}.\n• Because of shorter transport distances, food arrives {{10}} and with less waste.\n• Many operators lost money when {{11}} prices rose in 2022.\n• Crops best suited to indoor growing: leafy greens and {{12}}.\n• Some farms now use {{13}} power from wind or solar sources.',
          answers: {
            8: ['LED', 'LEDs'],
            9: ['year'],
            10: ['fresher'],
            11: ['energy'],
            12: ['herbs'],
            13: ['renewable'],
          },
        },
      ],
    },

    // ───────────────────────── PASSAGE 2 ─────────────────────────
    {
      id: 'p2',
      title: 'Passage 2',
      passage: {
        title: 'Reading the Ocean',
        subtitle: 'How the first Pacific voyagers found their way across thousands of kilometres of open water',
        paragraphs: [
          {
            label: 'A',
            text: 'When European explorers reached the islands of the central Pacific in the eighteenth century, they were astonished to find them already inhabited. People were living on specks of land separated by thousands of kilometres of open water, and the explorers could not understand how they had arrived there without compasses, charts or any of the instruments on which European sailors depended. Some concluded that the islands must have been settled by accident, by fishermen blown off course by storms.',
          },
          {
            label: 'B',
            text: 'That theory has since been abandoned. Archaeological and genetic evidence shows that the Pacific was settled deliberately, in a series of voyages that began around 3,000 years ago and continued until about 1250 CE, when New Zealand, Hawaii and Easter Island were reached. The voyagers travelled in large double-hulled canoes capable of carrying families, animals and plants, which suggests that they intended to establish permanent communities rather than simply to explore.',
          },
          {
            label: 'C',
            text: 'Their method of finding their way, now known as wayfinding, relied on a detailed knowledge of the natural world. The most important tool was the night sky. Navigators memorised the points on the horizon where dozens of stars rose and set, and used them as a kind of compass. As one star climbed too high to be useful, another rising at the same point would replace it, so that a single direction could be held throughout the night.',
          },
          {
            label: 'D',
            text: 'During the day, and on cloudy nights, navigators turned to the sea itself. Large ocean swells, generated by distant weather systems, travel in consistent directions for long periods. An experienced navigator could identify several different swells at once, often by feeling the motion of the canoe through his body rather than by looking at the water. Some accounts describe navigators lying down in the hull in order to sense the swells more accurately.',
          },
          {
            label: 'E',
            text: 'As a canoe approached land, other signs became available. Certain seabirds fly out to sea in the morning to fish and return to land at dusk, so their flight paths could reveal the direction of an island that was still below the horizon. Clouds tend to gather over islands and may appear tinted green when they reflect a lagoon. Even the pattern of swells changes as waves bend around an island, giving a skilled observer a sign of land up to 50 kilometres away.',
          },
          {
            label: 'F',
            text: "By the twentieth century, this knowledge had almost disappeared, and with it much of the evidence that the old voyages had been intentional. In 1976, however, a reconstructed canoe named Hōkūle'a sailed from Hawaii to Tahiti, a distance of over 4,000 kilometres, guided only by traditional methods. Its navigator, Mau Piailug, came from a small island in Micronesia where wayfinding had never stopped being taught. The success of the voyage not only demonstrated that the ancient journeys had been possible but also inspired a revival of navigation training across the Pacific, which continues today.",
          },
        ],
      },
      groups: [
        {
          type: 'matching',
          heading: 'Questions 14–19',
          instruction:
            'Reading Passage 2 has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.',
          optionsTitle: 'List of Headings',
          options: [
            { key: 'i', text: 'Clues that land is near' },
            { key: 'ii', text: 'An early explanation that proved wrong' },
            { key: 'iii', text: 'The dangers faced by ancient sailors' },
            { key: 'iv', text: 'Using the stars to hold a course' },
            { key: 'v', text: 'Evidence of planned migration' },
            { key: 'vi', text: 'A modern journey that renewed an old skill' },
            { key: 'vii', text: 'Navigating by the movement of the water' },
            { key: 'viii', text: 'How the canoes were built' },
          ],
          questions: [
            { n: 14, text: 'Paragraph A', answer: 'ii' },
            { n: 15, text: 'Paragraph B', answer: 'v' },
            { n: 16, text: 'Paragraph C', answer: 'iv' },
            { n: 17, text: 'Paragraph D', answer: 'vii' },
            { n: 18, text: 'Paragraph E', answer: 'i' },
            { n: 19, text: 'Paragraph F', answer: 'vi' },
          ],
        },
        {
          type: 'mcq',
          heading: 'Questions 20–23',
          instruction: 'Choose the correct letter, A, B, C or D.',
          questions: [
            {
              n: 20,
              text: 'Why did some Europeans believe the islands had been settled by accident?',
              options: [
                'The islanders had no written records.',
                'Storms in the Pacific were very frequent.',
                'The islanders themselves told them so.',
                'They could not explain how people had navigated without instruments.',
              ],
              answer: 'D',
            },
            {
              n: 21,
              text: 'The fact that voyagers carried animals and plants suggests that they',
              options: [
                'planned to settle in new places.',
                'were escaping from war.',
                'did not expect to find food on the islands.',
                'were trading with other islands.',
              ],
              answer: 'A',
            },
            {
              n: 22,
              text: 'According to paragraph C, what happened when a star rose too high?',
              options: [
                'Navigators stopped sailing until morning.',
                'They changed the direction of the canoe.',
                'They followed another star that rose at the same point.',
                'They used the moon instead.',
              ],
              answer: 'C',
            },
            {
              n: 23,
              text: "Mau Piailug was able to guide Hōkūle'a because he",
              options: [
                'had studied old European accounts.',
                'had trained in Hawaii for many years.',
                'came from a place where wayfinding was still taught.',
                'had sailed the same route before.',
              ],
              answer: 'C',
            },
          ],
        },
        {
          type: 'gap',
          heading: 'Questions 24–26',
          instruction: 'Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.',
          content:
            'Some navigators lay down in the hull to sense the {{24}} more accurately.\nSeabirds return to land at {{25}}, which can show where an island is.\nA cloud may appear {{26}} when it reflects a lagoon.',
          answers: {
            24: ['swells', 'ocean swells'],
            25: ['dusk'],
            26: ['green', 'tinted green'],
          },
        },
      ],
    },

    // ───────────────────────── PASSAGE 3 ─────────────────────────
    {
      id: 'p3',
      title: 'Passage 3',
      passage: {
        title: 'In Defence of Boredom',
        subtitle: 'Is boredom a problem to be solved — or a signal worth listening to?',
        paragraphs: [
          {
            text: 'Few emotions have as poor a reputation as boredom. We treat it as a problem to be solved, usually by reaching for a phone, and we tend to regard people who are often bored as lacking imagination. Yet a growing body of research suggests that this view is mistaken. Boredom, I would argue, is not a failure of the mind but one of its more useful signals, and our modern determination to eliminate it may be doing us more harm than good.',
          },
          {
            text: 'Part of the difficulty is that boredom has been studied far less than emotions such as fear or anger, and psychologists have only recently agreed on a working definition. In a widely cited paper, Professor Tomas Rivera described boredom as the uncomfortable state of wanting, but being unable, to engage in satisfying activity. The definition is significant because it presents boredom as a form of frustrated desire rather than as a simple absence of stimulation. The bored person, in other words, is not empty; they are looking for something.',
          },
          {
            text: 'This frustration may have a purpose. In one well-known experiment, Dr Helen Marsh asked a group of volunteers to spend fifteen minutes copying numbers from a telephone directory before completing a creativity test, in which they had to think of as many uses as possible for a pair of plastic cups. A second group took the test without doing the dull task first. The volunteers who had been bored produced significantly more ideas, and Marsh concluded that a mind with nothing to do will begin to search for stimulation internally, wandering in directions that it would not otherwise explore.',
          },
          {
            text: 'Not everyone is persuaded. Dr Lewis Grant points out that the creative benefits observed in laboratory studies are small and short-lived, and that they have not always been repeated when other teams have run similar experiments. He also warns that chronic boredom — boredom experienced frequently and over long periods — is associated with poorer performance at school and work, and with risky behaviour such as gambling. I accept these points, but they concern boredom that is endured for months, not the brief, everyday kind that I am defending.',
          },
          {
            text: "A more promising explanation comes from Dr Anika Shah, who argues that boredom functions as a signal that our current activity lacks either meaning or a suitable level of challenge. A task can be boring because it is too easy, but also because it is too difficult, or because we cannot see the point of it. In Shah's view, the emotion is less like an alarm than a compass: it does not tell us exactly what to do, but it indicates that we should change direction. Her studies of office workers found that those who were encouraged to notice their boredom, rather than suppress it, were more likely to reorganise their tasks in ways that made their work more engaging.",
          },
          {
            text: 'If Shah is right, then the habit of escaping boredom instantly may come at a cost. Smartphones offer an endless supply of small distractions, and many people now check them whenever they have even a few seconds without stimulation. Each check relieves the discomfort, but it also silences the signal before we have had a chance to act on it. Whether this is making us less creative is not yet clear, and it would be premature to blame technology for every modern ill. But it seems to me that children, in particular, should be allowed to experience a certain amount of boredom, since learning to tolerate it may be the first step towards learning what genuinely interests them.',
          },
        ],
      },
      groups: [
        {
          type: 'ynng',
          heading: 'Questions 27–31',
          instruction:
            'Do the following statements agree with the claims of the writer in Reading Passage 3? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.',
          questions: [
            { n: 27, text: 'People who are frequently bored are generally less imaginative than others.', answer: 'NO' },
            { n: 28, text: 'Trying to remove boredom from our lives completely may be harmful.', answer: 'YES' },
            { n: 29, text: 'Boredom is more common today than it was fifty years ago.', answer: 'NOT GIVEN' },
            { n: 30, text: "Some of Dr Grant's concerns about boredom are valid.", answer: 'YES' },
            { n: 31, text: 'Children should be protected from experiencing boredom.', answer: 'NO' },
          ],
        },
        {
          type: 'matching',
          heading: 'Questions 32–36',
          instruction:
            'Look at the following statements and the list of researchers below. Match each statement with the correct researcher, A–D. You may use any letter more than once.',
          optionsTitle: 'List of Researchers',
          options: [
            { key: 'A', text: 'Tomas Rivera' },
            { key: 'B', text: 'Helen Marsh' },
            { key: 'C', text: 'Lewis Grant' },
            { key: 'D', text: 'Anika Shah' },
          ],
          questions: [
            { n: 32, text: 'Boredom may occur when a task is too hard.', answer: 'D' },
            { n: 33, text: 'Long-term boredom is linked to dangerous activities.', answer: 'C' },
            { n: 34, text: 'Boredom involves a desire for activity that cannot be satisfied.', answer: 'A' },
            { n: 35, text: 'People who had performed a dull task generated more ideas.', answer: 'B' },
            { n: 36, text: 'Some findings about boredom and creativity have not been reproduced.', answer: 'C' },
          ],
        },
        {
          type: 'mcq',
          heading: 'Questions 37–40',
          instruction: 'Choose the correct letter, A, B, C or D.',
          questions: [
            {
              n: 37,
              text: 'In the experiment described in the third paragraph, the bored volunteers',
              options: [
                'copied numbers for longer than expected.',
                'performed worse on the creativity test.',
                'refused to finish the dull task.',
                'suggested more uses for an object.',
              ],
              answer: 'D',
            },
            {
              n: 38,
              text: 'Shah compares boredom to a compass because it',
              options: [
                'shows us exactly what to do next.',
                'warns us of immediate danger.',
                'suggests that we need to change what we are doing.',
                'helps us find our way in unfamiliar places.',
              ],
              answer: 'C',
            },
            {
              n: 39,
              text: "Office workers in Shah's studies who paid attention to their boredom",
              options: [
                'changed the way they organised their tasks.',
                'asked for more difficult work.',
                'were more likely to leave their jobs.',
                'used their phones less often.',
              ],
              answer: 'A',
            },
            {
              n: 40,
              text: "What is the writer's main purpose in the passage?",
              options: [
                'to argue that boredom has value',
                'to criticise research on boredom',
                'to explain how smartphones affect the brain',
                'to compare different definitions of boredom',
              ],
              answer: 'A',
            },
          ],
        },
      ],
    },
  ],
}

export default ielts1
