import type { MockTest } from '../types'

const cefr1: MockTest = {
  id: 'cefr-multilevel-1',
  exam: 'CEFR',
  title: 'CEFR Multilevel Reading — Test 1',
  description: '5 ta qism, 35 ta savol. Gap-fill, matching, headings, MCQ, TFNG, summary.',
  durationMin: 60,
  level: 'B1–C1',
  parts: [
    // ───────────────────────── PART 1 ─────────────────────────
    {
      id: 'c1',
      title: 'Part 1',
      groups: [
        {
          type: 'gap',
          heading: 'Questions 1–6',
          instruction: 'Read the text. Fill in each gap with ONE word only.',
          title: 'Riverside Community Library',
          content:
            'Dear residents,\n\nWe are pleased to announce that the Riverside Community Library will reopen {{1}} Monday, 3 March, after six months of renovation. The building now has a new children\'s area, a quiet study room and twenty computers which members can use free {{2}} charge.\n\nTo celebrate the reopening, we are organising a series of events throughout the month. On the first Saturday, a local author will read from her latest novel and answer questions from the audience. Places are limited, {{3}} we recommend booking in advance at the front desk.\n\nPlease note that our opening hours have changed. We will now be open from 9 a.m. until 8 p.m. on weekdays, and from 10 a.m. to 4 p.m. at weekends. If you borrowed books {{4}} the renovation began, you can return them without paying a fine until the end of March.\n\nWe would also like to thank all the volunteers {{5}} helped us move thousands of books to our temporary location. We could not have done it without {{6}}.\n\nWe look forward to seeing you soon!',
          answers: {
            1: ['on'],
            2: ['of'],
            3: ['so'],
            4: ['before'],
            5: ['who', 'that'],
            6: ['you', 'them'],
          },
        },
      ],
    },

    // ───────────────────────── PART 2 ─────────────────────────
    {
      id: 'c2',
      title: 'Part 2',
      passage: {
        title: 'Evening and Weekend Courses',
        subtitle: 'Sunrise Community Centre — Spring Term',
        paragraphs: [
          { label: 'A', heading: 'Photography for Beginners', text: "Learn to use your camera's manual settings and take better photos in different kinds of light. Weekly evening classes on Tuesdays. Bring your own camera — phones are not suitable for this course." },
          { label: 'B', heading: 'Conversational Spanish', text: 'For people who already know the basics and want to speak more confidently. Small groups and lots of speaking practice with a native-speaker teacher. Saturday mornings.' },
          { label: 'C', heading: 'Healthy Cooking on a Budget', text: 'Simple, nutritious meals that cost very little to prepare. Ideal for students and young parents. All ingredients are provided. Wednesday evenings.' },
          { label: 'D', heading: 'Website Building', text: 'Create your own website without writing any code. Perfect for small business owners who want to sell their products online. Laptops provided. Thursday evenings.' },
          { label: 'E', heading: 'Public Speaking', text: 'Overcome your nerves and learn to give clear presentations at work or university. Every participant gives a short talk each week and receives helpful feedback.' },
          { label: 'F', heading: 'Gardening Club', text: "Grow vegetables and herbs in the centre's rooftop garden. All tools supplied. Sunday mornings. Suitable for all ages — children are welcome with an adult." },
          { label: 'G', heading: 'Spanish from Zero', text: 'Absolute beginners welcome! Learn greetings, numbers and useful everyday phrases in a relaxed atmosphere. Monday evenings.' },
          { label: 'H', heading: 'Yoga for Office Workers', text: 'Gentle exercises to reduce the back pain and stress caused by long hours at a desk. 45-minute lunchtime sessions, Monday to Friday.' },
          { label: 'I', heading: 'Creative Writing', text: "Write short stories and poems and share them with a friendly group. Each term ends with a printed book of members' best work." },
          { label: 'J', heading: 'Smartphone Photography', text: 'Take impressive photos and edit them using only your phone. No expensive equipment needed. Friday evenings.' },
        ],
      },
      groups: [
        {
          type: 'matching',
          heading: 'Questions 7–14',
          instruction:
            'Read the descriptions of eight people (7–14) and the course descriptions (A–J). Choose the most suitable course for each person. There are TWO extra courses which you do not need to use.',
          optionsTitle: 'Courses',
          options: [
            { key: 'A', text: 'Photography for Beginners' },
            { key: 'B', text: 'Conversational Spanish' },
            { key: 'C', text: 'Healthy Cooking on a Budget' },
            { key: 'D', text: 'Website Building' },
            { key: 'E', text: 'Public Speaking' },
            { key: 'F', text: 'Gardening Club' },
            { key: 'G', text: 'Spanish from Zero' },
            { key: 'H', text: 'Yoga for Office Workers' },
            { key: 'I', text: 'Creative Writing' },
            { key: 'J', text: 'Smartphone Photography' },
          ],
          questions: [
            { n: 7, text: 'Dilnoza has just started a handmade jewellery business and wants customers to be able to buy her products on the internet.', answer: 'D' },
            { n: 8, text: 'Javohir works long hours at a computer and often has backache. He can only attend classes during his lunch break.', answer: 'H' },
            { n: 9, text: 'Malika studied Spanish at school for three years but feels shy when she has to talk to native speakers. She is free at weekends.', answer: 'B' },
            { n: 10, text: "Sardor would like to take better pictures but doesn't want to buy a camera.", answer: 'J' },
            { n: 11, text: 'Nodira has two young children and is looking for an outdoor activity the whole family can do together.', answer: 'F' },
            { n: 12, text: 'Bekzod has to present his research at a conference next month and gets very nervous when speaking in front of people.', answer: 'E' },
            { n: 13, text: 'Kamola enjoys writing stories and would love to see her work in print one day.', answer: 'I' },
            { n: 14, text: 'Aziz is a university student who wants to learn how to make cheap, healthy meals.', answer: 'C' },
          ],
        },
      ],
    },

    // ───────────────────────── PART 3 ─────────────────────────
    {
      id: 'c3',
      title: 'Part 3',
      passage: {
        title: 'Why We Need to Sleep',
        paragraphs: [
          { label: '1', text: 'For most of history, sleep was considered a passive state in which the body and mind simply switched off. Today, scientists know that this is far from true. During sleep, the brain remains highly active, cycling through different stages several times each night, and many vital processes take place only while we are asleep.' },
          { label: '2', text: "One of the most important of these processes concerns memory. Research shows that information learned during the day is replayed and strengthened while we sleep. Students who sleep well after studying tend to remember more than those who stay up late revising, which suggests that a good night's rest may be more useful than an extra hour with a textbook." },
          { label: '3', text: 'Sleep also plays a key role in physical health. While we rest, the body repairs damaged tissue and releases hormones that control growth and appetite. People who regularly sleep less than six hours a night are more likely to gain weight, partly because lack of sleep increases the hormone that makes us feel hungry.' },
          { label: '4', text: 'Despite this, many people do not get enough sleep. Long working hours, stress and the use of electronic devices late at night all contribute to the problem. The blue light produced by screens is particularly harmful, as it tells the brain that it is still daytime and delays the release of melatonin, the hormone that makes us feel sleepy.' },
          { label: '5', text: 'Teenagers are especially affected. During adolescence, the body clock naturally shifts later, which means that teenagers often do not feel tired until around 11 p.m. However, most schools start early in the morning, so many young people are forced to wake up before their bodies are ready. Some schools that have moved their start time later have reported better attendance and higher grades.' },
          { label: '6', text: 'Fortunately, there are simple steps that can improve the quality of our sleep. Experts recommend going to bed and waking up at the same time every day, even at weekends, and keeping the bedroom cool, dark and quiet. Avoiding caffeine in the afternoon and putting phones away an hour before bed can also make a significant difference.' },
        ],
      },
      groups: [
        {
          type: 'matching',
          heading: 'Questions 15–20',
          instruction:
            'Read the text. Choose the correct heading (A–H) for each paragraph (1–6). There are TWO extra headings which you do not need to use.',
          optionsTitle: 'Headings',
          options: [
            { key: 'A', text: 'Practical advice for better rest' },
            { key: 'B', text: 'Why some people need less sleep' },
            { key: 'C', text: 'A belief that science has disproved' },
            { key: 'D', text: 'Young people and the school timetable' },
            { key: 'E', text: 'How sleep helps us remember' },
            { key: 'F', text: 'The dangers of sleeping pills' },
            { key: 'G', text: 'Causes of a widespread problem' },
            { key: 'H', text: 'How the body recovers at night' },
          ],
          questions: [
            { n: 15, text: 'Paragraph 1', answer: 'C' },
            { n: 16, text: 'Paragraph 2', answer: 'E' },
            { n: 17, text: 'Paragraph 3', answer: 'H' },
            { n: 18, text: 'Paragraph 4', answer: 'G' },
            { n: 19, text: 'Paragraph 5', answer: 'D' },
            { n: 20, text: 'Paragraph 6', answer: 'A' },
          ],
        },
      ],
    },

    // ───────────────────────── PART 4 ─────────────────────────
    {
      id: 'c4',
      title: 'Part 4',
      passage: {
        title: 'The Village That Went Solar',
        paragraphs: [
          { text: 'When Lena Hoffmann arrived in the mountain village of Tervik in 2015, she was not planning to change anything. A software engineer from Berlin, she had rented a small house for the summer to recover from years of stressful work. But within a few weeks she noticed a problem that the villagers had stopped talking about: electricity. The village was connected to the national grid by a single line that ran across the mountains, and in winter, when storms brought down the cables, Tervik could be without power for days at a time.' },
          { text: "Hoffmann began asking questions. She learned that the 300 residents paid some of the highest electricity prices in the country, because maintaining the long line was so expensive. Several families had already moved to the city, and the village school, which had once taught over a hundred children, now had just twenty-three pupils. 'People told me the village was dying,' she recalls. 'They didn't say it angrily. They just accepted it.'" },
          { text: 'Her idea was simple: if the village could produce its own electricity, it would no longer depend on the unreliable line. The slopes above Tervik receive more hours of sunshine than almost anywhere else in the region, and a fast-flowing river runs through the valley. Hoffmann suggested a combination of solar panels and a small hydroelectric generator, with batteries to store energy for cloudy days.' },
          { text: 'At first, the reaction was cautious. Older residents worried about the cost and about the appearance of solar panels on the hillside, which is popular with tourists. Hoffmann spent the winter attending village meetings, answering questions and adjusting the plan. The panels were moved to the roofs of houses and farm buildings, where they would be less visible, and a cooperative was formed so that every household could buy a share in the project. Around half the money came from residents themselves; the rest was provided by a regional development fund.' },
          { text: 'The system was switched on in the autumn of 2018. In its first full year, it produced around 20 per cent more electricity than the village used, and the surplus was sold back to the national grid. Electricity bills fell by almost half, and the money earned from selling power was used to repair the school roof and to buy a minibus that takes elderly residents to the nearest town.' },
          { text: "Perhaps the most surprising result has been the return of young people. Several families who had left have come back, and the school now has forty-one pupils. Hoffmann, who never returned to Berlin, believes the project changed more than the village's energy supply. 'Before, people felt that decisions about their lives were made somewhere else,' she says. 'Now they know they can solve problems themselves.'" },
        ],
      },
      groups: [
        {
          type: 'mcq',
          heading: 'Questions 21–24',
          instruction: 'Read the text. Choose the correct answer, A, B, C or D.',
          questions: [
            {
              n: 21,
              text: 'Why did Lena Hoffmann first go to Tervik?',
              options: ['to start an energy project', 'to take a break from her job', 'to visit relatives', 'to work as a teacher'],
              answer: 'B',
            },
            {
              n: 22,
              text: 'Electricity in Tervik was expensive because',
              options: [
                'the line across the mountains was costly to maintain.',
                'the village used a lot of power.',
                'there were very few customers.',
                'storms often damaged people’s houses.',
              ],
              answer: 'A',
            },
            {
              n: 23,
              text: 'What change was made to the plan after the village meetings?',
              options: [
                'The hydroelectric generator was removed.',
                'The project was made smaller.',
                'The solar panels were placed on buildings.',
                'Tourists were asked to contribute money.',
              ],
              answer: 'C',
            },
            {
              n: 24,
              text: 'How did the village use the money from selling electricity?',
              options: ['to lower local taxes', 'to build a new school', "to pay teachers' salaries", 'to improve local facilities and services'],
              answer: 'D',
            },
          ],
        },
        {
          type: 'tfng',
          heading: 'Questions 25–29',
          instruction: 'Do the following statements agree with the information in the text? Choose TRUE, FALSE or NOT GIVEN.',
          questions: [
            { n: 25, text: 'Before 2015, the villagers often complained about the electricity supply.', answer: 'FALSE' },
            { n: 26, text: 'The number of pupils at the village school had fallen.', answer: 'TRUE' },
            { n: 27, text: 'Hoffmann had previous experience of building solar energy systems.', answer: 'NOT GIVEN' },
            { n: 28, text: 'All the money for the project came from the villagers.', answer: 'FALSE' },
            { n: 29, text: 'The system produces more electricity than Tervik needs.', answer: 'TRUE' },
          ],
        },
      ],
    },

    // ───────────────────────── PART 5 ─────────────────────────
    {
      id: 'c5',
      title: 'Part 5',
      passage: {
        title: 'The Science of Habits',
        paragraphs: [
          { text: 'Why is it so difficult to start going to the gym, yet so easy to check our phones a hundred times a day? According to researchers who study human behaviour, the answer lies in the way habits are formed.' },
          { text: 'A habit is a behaviour that has become automatic, performed with little or no conscious thought. Scientists describe habits as following a simple loop. First, there is a cue — a trigger such as a time of day, a place or a feeling. This is followed by a routine, the behaviour itself. Finally, there is a reward, a pleasant result that teaches the brain the loop is worth remembering. Over time, the brain begins to expect the reward as soon as it notices the cue, and the behaviour starts to happen almost by itself.' },
          { text: 'This explains why bad habits are so hard to break. The reward for checking a phone — a new message, perhaps, or an interesting video — arrives instantly, while the rewards of exercise, such as better health, may take months to appear. The brain naturally prefers rewards that come quickly.' },
          { text: 'How long does it take to form a new habit? A popular belief holds that the answer is twenty-one days, but this figure has little scientific basis. In one study, participants who tried to adopt a new daily behaviour, such as eating a piece of fruit with lunch, took anywhere from 18 to 254 days before it became automatic. The average was around two months. Simple behaviours became habits faster than complicated ones.' },
          { text: 'Experts suggest several strategies for those who want to build better habits. One is to start very small: rather than promising to run five kilometres every day, a person might commit to simply putting on their running shoes. Another is to link the new behaviour to an existing habit, for example by doing ten press-ups straight after brushing your teeth. Finally, it helps to make the reward immediate — some people allow themselves to listen to their favourite podcast only while exercising.' },
          { text: 'Perhaps the most encouraging finding is that missing a single day does not seem to matter. In the study mentioned above, participants who occasionally forgot their new behaviour were just as likely to form the habit in the end. What counts, it appears, is not perfection but consistency over time.' },
        ],
      },
      groups: [
        {
          type: 'gap',
          heading: 'Questions 30–33',
          instruction: 'Complete the summary. Use ONE word from the text for each answer.',
          title: 'Summary',
          content:
            'A habit is formed through a loop. It begins with a {{30}}, such as a place or a feeling, which leads to a routine. The loop ends with a {{31}}, which teaches the brain to remember the behaviour. Bad habits are hard to stop because their rewards arrive {{32}}. Research shows that, on average, a new habit takes about two {{33}} to form.',
          answers: {
            30: ['cue', 'trigger'],
            31: ['reward'],
            32: ['instantly', 'quickly', 'immediately'],
            33: ['months'],
          },
        },
        {
          type: 'mcq',
          heading: 'Questions 34–35',
          instruction: 'Choose the correct answer, A, B, C or D.',
          questions: [
            {
              n: 34,
              text: "What does the writer say about the 'twenty-one days' belief?",
              options: [
                'It is supported by research.',
                'It applies only to simple habits.',
                'It is not based on strong evidence.',
                'It was first suggested by scientists.',
              ],
              answer: 'C',
            },
            {
              n: 35,
              text: 'According to the text, what matters most when forming a habit?',
              options: [
                'never missing a single day',
                'continuing regularly over a long period',
                'choosing difficult goals',
                'receiving rewards from other people',
              ],
              answer: 'B',
            },
          ],
        },
      ],
    },
  ],
}

export default cefr1
