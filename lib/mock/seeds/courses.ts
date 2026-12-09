import type { Course, InstructorSummary, MasterRecord } from '@/lib/api/types'

export const mastersSeed: MasterRecord[] = [
  { id: 'cat-1', kind: 'category', name: 'Design', subtitle: 'UI/UX, product strategy & research', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'cat-2', kind: 'category', name: 'Data & Technology', subtitle: 'Python, analytics & engineering', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'cat-3', kind: 'category', name: 'Business', subtitle: 'Leadership, operations & strategy', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'cat-4', kind: 'category', name: 'Writing', subtitle: 'Editorial craft & communication', status: 'Active', createdAt: 'Jul 2025' },
  { id: 'cat-5', kind: 'category', name: 'AI & Productivity', subtitle: 'AI study workflows & automation', status: 'Active', createdAt: 'Aug 2025' },
  { id: 'lvl-1', kind: 'level', name: 'Beginner', subtitle: 'No prior experience required', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'lvl-2', kind: 'level', name: 'Intermediate', subtitle: 'Foundational knowledge helpful', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'lvl-3', kind: 'level', name: 'Advanced', subtitle: 'For experienced practitioners', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'dur-1', kind: 'duration', name: '3 weeks', subtitle: 'Short intensive sprint', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'dur-2', kind: 'duration', name: '4 weeks', subtitle: '1-month cohort pace', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'dur-3', kind: 'duration', name: '5 weeks', subtitle: 'Focused workshop track', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'dur-4', kind: 'duration', name: '6 weeks', subtitle: 'Standard project course', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'dur-5', kind: 'duration', name: '8 weeks', subtitle: 'Deep multi-module track', status: 'Active', createdAt: 'Jun 2025' },
  { id: 'dur-6', kind: 'duration', name: '12 weeks', subtitle: 'Full semester capstone', status: 'Active', createdAt: 'Jul 2025' },
  {
    id: 'inst-1',
    kind: 'instructor',
    name: 'Nadia Rahman',
    subtitle: 'Principal Product Designer',
    bio: '10+ years shaping human-centered mobile and SaaS products for global education and fintech teams.',
    status: 'Active',
    createdAt: 'Jun 2025',
  },
  {
    id: 'inst-2',
    kind: 'instructor',
    name: 'Marcus Chen',
    subtitle: 'Lead Data Scientist',
    bio: 'Specializes in applied Python analytics, clear visual storytelling, and practical decision science.',
    status: 'Active',
    createdAt: 'Jul 2025',
  },
  {
    id: 'inst-3',
    kind: 'instructor',
    name: 'Amara Okafor',
    subtitle: 'VP of Organizational Leadership',
    bio: 'Advises founders and academic leaders on collaborative culture, strategic clarity, and team coaching.',
    status: 'Active',
    createdAt: 'May 2025',
  },
  {
    id: 'inst-4',
    kind: 'instructor',
    name: 'Elliot Park',
    subtitle: 'Editorial Director & Author',
    bio: 'Helps builders, educators, and product teams write crisper narratives, briefs, and documentation.',
    status: 'Active',
    createdAt: 'Aug 2025',
  },
]

export const instructorsSeed: InstructorSummary[] = [
  {
    id: 'inst-1',
    name: 'Nadia Rahman',
    title: 'Principal Product Designer',
    bio: '10+ years shaping human-centered mobile and SaaS products for global education and fintech teams.',
    avatarInitials: 'NR',
    studentsCount: '4.2k',
    coursesCount: 3,
  },
  {
    id: 'inst-2',
    name: 'Marcus Chen',
    title: 'Lead Data Scientist',
    bio: 'Specializes in applied Python analytics, clear visual storytelling, and practical decision science.',
    avatarInitials: 'MC',
    studentsCount: '3.1k',
    coursesCount: 2,
  },
  {
    id: 'inst-3',
    name: 'Amara Okafor',
    title: 'VP of Organizational Leadership',
    bio: 'Advises founders and academic leaders on collaborative culture, strategic clarity, and team coaching.',
    avatarInitials: 'AO',
    studentsCount: '2.4k',
    coursesCount: 2,
  },
  {
    id: 'inst-4',
    name: 'Elliot Park',
    title: 'Editorial Director & Author',
    bio: 'Helps builders, educators, and product teams write crisper narratives, briefs, and documentation.',
    avatarInitials: 'EP',
    studentsCount: '1.9k',
    coursesCount: 2,
  },
]

export const coursesSeed: Course[] = [
  {
    id: 'c1',
    slug: 'product-design',
    title: 'Product Design Foundations',
    subtitle: 'Turn user research into clear, testable digital experiences.',
    category: 'Design',
    instructorId: 'inst-1',
    instructor: 'Nadia Rahman',
    instructorTitle: 'Principal Product Designer',
    duration: '8 weeks',
    level: 'Beginner',
    isFree: true,
    price: 0,
    priceLabel: 'Free',
    rating: 4.9,
    reviewsCount: 412,
    students: '2.4k',
    image: '/images/course-design.png',
    description:
      'Learn how thoughtful research turns into digital products people genuinely enjoy using. Move step by step from user interviews and journey mapping to wireframes and interactive prototypes.',
    objectives: [
      'Conduct structured user discovery interviews without leading questions',
      'Synthesize insights into clear problem statements and experience maps',
      'Design accessible interface flows with strong visual hierarchy',
      'Validate clickable prototypes through lightweight usability testing',
    ],
    totalLessons: 6,
    featured: true,
    status: 'published',
    modules: [
      {
        id: 'c1-m1',
        title: 'Module 1 · Begin with People',
        description: 'Build empathy and frame real user problems before sketching.',
        lessons: [
          {
            id: 'c1-l1',
            title: 'Welcome to Product Design',
            duration: '06:15',
            type: 'video',
            videoTitle: 'How great products start with everyday observation',
            summary:
              'An orientation to the course workflow, critique norms, and how design connects user needs with product outcomes.',
            content: [
              'Great digital products rarely start with a polished UI kit. They start with noticing friction in someone’s day and asking why it happens.',
              'Throughout this course you will work on one realistic case study—improving how students discover and schedule study sessions.',
            ],
            resources: [
              {
                id: 'r1',
                title: 'Course Syllabus & Project Brief.pdf',
                type: 'pdf',
                size: '1.4 MB',
                url: '#resource-syllabus',
              },
            ],
          },
          {
            id: 'c1-l2',
            title: 'The Designer’s Mindset',
            duration: '12:40',
            type: 'text',
            summary:
              'Explore the shift from jumping straight to solutions to framing hypotheses and testing assumptions.',
            content: [
              'Beginners often confuse design with visual decoration. In practice, visual clarity is the final layer of a much deeper problem-solving discipline.',
              'Keep three questions close during every project: Who is stuck? What are they trying to accomplish? How will we know our solution helped?',
              'Use the attached reflection worksheet to capture two moments of digital friction you experienced this week.',
            ],
            resources: [
              {
                id: 'r2',
                title: 'Discovery Reflection Worksheet.docx',
                type: 'doc',
                size: '640 KB',
                url: '#resource-worksheet',
              },
            ],
          },
          {
            id: 'c1-l3',
            title: 'Listen Before You Sketch',
            duration: '18:05',
            type: 'video',
            videoTitle: 'Running 20-minute discovery interviews',
            summary:
              'Practical techniques for asking open-ended questions, embracing silence, and spotting behavioral patterns.',
            content: [
              'Instead of asking "Would you use a calendar feature?", ask "Walk me through the last time you planned your study week."',
              'Past behavior is far more reliable than hypothetical future promises.',
            ],
            resources: [
              {
                id: 'r3',
                title: 'Interview Question Bank.pdf',
                type: 'pdf',
                size: '920 KB',
                url: '#resource-interview-bank',
              },
            ],
          },
        ],
      },
      {
        id: 'c1-m2',
        title: 'Module 2 · Map & Prototype',
        description: 'Translate research insights into structured flows and testable screens.',
        lessons: [
          {
            id: 'c1-l4',
            title: 'Journey Mapping Workshop',
            duration: '15:20',
            type: 'document',
            summary:
              'Review a complete annotated journey map template showing stages, pain points, and design opportunities.',
            content: [
              'A journey map aligns designers, engineers, and educators around one shared timeline of what a learner experiences.',
              'Highlight emotional dips and handoff gaps—these are your highest-leverage opportunities for improvement.',
            ],
            resources: [
              {
                id: 'r4',
                title: 'Journey Map Reference Deck.pdf',
                type: 'slides',
                size: '2.8 MB',
                url: '#resource-journey-deck',
              },
            ],
          },
          {
            id: 'c1-l5',
            title: 'Wireframing Core User Flows',
            duration: '19:45',
            type: 'video',
            videoTitle: 'From sticky notes to low-fidelity screens',
            summary:
              'Sketch clear screen hierarchies using spacing, grouping, and action clarity before adding color.',
            content: [
              'Low-fidelity wireframes invite honest critique because nobody gets distracted by button colors or photography.',
              'Always design the primary action, empty state, and error recovery state together.',
            ],
            resources: [
              {
                id: 'r5',
                title: 'Wireframe Checklist.pdf',
                type: 'pdf',
                size: '510 KB',
                url: '#resource-wireframe-checklist',
              },
            ],
          },
          {
            id: 'c1-l6',
            title: 'Running Your First Usability Test',
            duration: '14:30',
            type: 'text',
            summary:
              'Learn how to run a 5-participant test session and turn observations into actionable iteration notes.',
            content: [
              'Testing with just five representative learners uncovers the vast majority of usability blockers.',
              'Give participants realistic tasks rather than clicking instructions, and observe where they hesitate.',
            ],
            resources: [
              {
                id: 'r6',
                title: 'Usability Script Template.pdf',
                type: 'pdf',
                size: '780 KB',
                url: '#resource-usability-script',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'c2',
    slug: 'data-storytelling',
    title: 'Data Storytelling with Python',
    subtitle: 'Analyze real datasets and communicate insights with clarity.',
    category: 'Data & Technology',
    instructorId: 'inst-2',
    instructor: 'Marcus Chen',
    instructorTitle: 'Lead Data Scientist',
    duration: '6 weeks',
    level: 'Intermediate',
    isFree: false,
    price: 49,
    priceLabel: '₹49',
    rating: 4.8,
    reviewsCount: 318,
    students: '1.8k',
    image: '/images/course-data.png',
    description:
      'Find the human story inside complex spreadsheets and databases. Clean messy records with Pandas, craft clear visual narratives, and present findings decision-makers act on.',
    objectives: [
      'Clean, reshape, and aggregate messy tabular datasets using Python & Pandas',
      'Choose the right chart type for comparisons, trends, and distributions',
      'Remove chart clutter and annotate key takeaways for executive audiences',
      'Build an end-to-end visual narrative report from raw CSV data',
    ],
    totalLessons: 5,
    featured: true,
    status: 'published',
    modules: [
      {
        id: 'c2-m1',
        title: 'Module 1 · Cleaning & Exploring Data',
        description: 'Prepare real-world datasets responsibly before plotting.',
        lessons: [
          {
            id: 'c2-l1',
            title: 'From Raw Tables to Questions',
            duration: '10:15',
            type: 'video',
            videoTitle: 'Framing analytical questions with Pandas',
            summary:
              'Set up your notebook workflow and learn how to profile missing values, duplicates, and outliers.',
            content: [
              'Every reliable chart depends on trustworthy data preparation. Start by inspecting data types, null distributions, and unexpected categories.',
            ],
            resources: [
              {
                id: 'r21',
                title: 'Starter Notebook & Dataset Guide.pdf',
                type: 'pdf',
                size: '1.2 MB',
                url: '#resource-pandas-guide',
              },
            ],
          },
          {
            id: 'c2-l2',
            title: 'Aggregation Patterns That Matter',
            duration: '14:50',
            type: 'text',
            summary:
              'Compare means vs medians, cohort retention groupings, and rolling averages.',
            content: [
              'Averages often hide skewed realities. Pairing median benchmarks with interquartile ranges gives stakeholders a far truer picture.',
            ],
            resources: [
              {
                id: 'r22',
                title: 'Pandas Aggregation Cheat Sheet.pdf',
                type: 'pdf',
                size: '740 KB',
                url: '#resource-cheat-sheet',
              },
            ],
          },
        ],
      },
      {
        id: 'c2-m2',
        title: 'Module 2 · Visual Clarity & Narrative',
        description: 'Design charts that explain the "so what" in seconds.',
        lessons: [
          {
            id: 'c2-l3',
            title: 'Choosing the Right Visual Encoding',
            duration: '16:25',
            type: 'video',
            videoTitle: 'Matching chart idioms to business questions',
            summary:
              'Avoid dual-axis traps and learn when slope charts, bar charts, or small multiples shine.',
            content: [
              'Use direct data labels and action-oriented chart titles instead of generic labels like "Sales by Quarter".',
            ],
            resources: [
              {
                id: 'r23',
                title: 'Visual Encoding Reference.pdf',
                type: 'slides',
                size: '3.1 MB',
                url: '#resource-visual-encoding',
              },
            ],
          },
          {
            id: 'c2-l4',
            title: 'Annotating Key Takeaways',
            duration: '13:10',
            type: 'document',
            summary:
              'Study annotated before-and-after examples of executive data decks.',
            content: [
              'Color should signal meaning, not decorate every bar. Highlight the focal series and mute supporting context.',
            ],
            resources: [
              {
                id: 'r24',
                title: 'Before & After Chart Critiques.pdf',
                type: 'pdf',
                size: '2.0 MB',
                url: '#resource-critiques',
              },
            ],
          },
          {
            id: 'c2-l5',
            title: 'Presenting Your Data Story',
            duration: '15:00',
            type: 'text',
            summary:
              'Structure your presentation into Context, Tension, Insight, and Recommended Action.',
            content: [
              'Lead with the decision your audience needs to make, then walk through the evidence that supports it.',
            ],
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: 'c3',
    slug: 'creative-leadership',
    title: 'Creative Leadership',
    subtitle: 'Lead multidisciplinary teams with clarity, trust, and momentum.',
    category: 'Business',
    instructorId: 'inst-3',
    instructor: 'Amara Okafor',
    instructorTitle: 'VP of Organizational Leadership',
    duration: '5 weeks',
    level: 'Advanced',
    isFree: false,
    price: 69,
    priceLabel: '₹69',
    rating: 4.9,
    reviewsCount: 245,
    students: '980',
    image: '/images/course-leadership.png',
    description:
      'Build the communication rituals, decision frameworks, and coaching habits needed to guide high-performing teams through ambiguity and growth.',
    objectives: [
      'Run structured critique and alignment meetings that respect deep work',
      'Give candid, supportive feedback using observable behavior frameworks',
      'Delegate ownership with clear guardrails and shared accountability',
      'Lead teams calmly through strategic pivots and tight deadlines',
    ],
    totalLessons: 4,
    featured: true,
    status: 'published',
    modules: [
      {
        id: 'c3-m1',
        title: 'Module 1 · Clarity & Psychological Safety',
        description: 'Set expectations that unlock initiative.',
        lessons: [
          {
            id: 'c3-l1',
            title: 'Leading Through Shared Context',
            duration: '14:10',
            type: 'video',
            videoTitle: 'Why alignment beats micromanagement',
            summary:
              'Replace status-chasing with crisp context memos and outcome milestones.',
            content: [
              'Teams move fastest when everyone understands both the goal and the constraints without waiting for permission on every detail.',
            ],
            resources: [
              {
                id: 'r31',
                title: 'Team Charter Template.pdf',
                type: 'pdf',
                size: '840 KB',
                url: '#resource-charter',
              },
            ],
          },
          {
            id: 'c3-l2',
            title: 'Feedback Without Friction',
            duration: '11:45',
            type: 'text',
            summary:
              'Practice the Situation-Behavior-Impact model in 1:1 conversations.',
            content: [
              'Timely, specific feedback is an act of care. Anchor conversations on observable moments and future outcomes.',
            ],
            resources: [],
          },
        ],
      },
      {
        id: 'c3-m2',
        title: 'Module 2 · Decision Cadence & Coaching',
        description: 'Scale yourself by growing leaders around you.',
        lessons: [
          {
            id: 'c3-l3',
            title: 'Delegation Guardrails',
            duration: '16:00',
            type: 'document',
            summary:
              'A practical delegation matrix separating reversible from irreversible decisions.',
            content: [
              'Distinguish between one-way doors and two-way doors so your team knows when to experiment boldly.',
            ],
            resources: [
              {
                id: 'r33',
                title: 'Delegation Playbook.pdf',
                type: 'pdf',
                size: '1.1 MB',
                url: '#resource-delegation',
              },
            ],
          },
          {
            id: 'c3-l4',
            title: 'Sustaining Creative Energy',
            duration: '12:30',
            type: 'video',
            videoTitle: 'Preventing burnout during high-stakes launches',
            summary:
              'Design sustainable sprint rhythms and meaningful retrospectives.',
            content: [
              'Celebrate shipped milestones and run blameless retrospectives so teams keep learning without fear.',
            ],
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: 'c4',
    slug: 'writing-for-impact',
    title: 'Writing for Impact',
    subtitle: 'Craft clear, persuasive prose for modern teams and learners.',
    category: 'Writing',
    instructorId: 'inst-4',
    instructor: 'Elliot Park',
    instructorTitle: 'Editorial Director & Author',
    duration: '4 weeks',
    level: 'Beginner',
    isFree: true,
    price: 0,
    priceLabel: 'Free',
    rating: 4.7,
    reviewsCount: 190,
    students: '1.2k',
    image: '/images/course-writing.png',
    description:
      'Write with purpose and precision—from compelling opening hooks and executive memos to crisp course materials and final line edits.',
    objectives: [
      'Structure arguments so busy readers grasp the core message in 30 seconds',
      'Replace vague jargon with concrete verbs and vivid examples',
      'Edit drafts systematically for flow, rhythm, and brevity',
    ],
    totalLessons: 4,
    featured: true,
    status: 'published',
    modules: [
      {
        id: 'c4-m1',
        title: 'Module 1 · Structure First',
        description: 'Organize ideas before polishing sentences.',
        lessons: [
          {
            id: 'c4-l1',
            title: 'The 30-Second Reader Test',
            duration: '09:40',
            type: 'video',
            videoTitle: 'Leading with the core point',
            summary: 'Use the pyramid principle to respect your reader’s attention.',
            content: [
              'State your conclusion upfront, then support it with three well-ordered pillars of evidence.',
            ],
            resources: [
              {
                id: 'r41',
                title: 'Executive Memo Outline.pdf',
                type: 'pdf',
                size: '520 KB',
                url: '#resource-memo',
              },
            ],
          },
          {
            id: 'c4-l2',
            title: 'Active Voice & Concrete Detail',
            duration: '11:20',
            type: 'text',
            summary: 'Cut filler phrases and energize flat paragraphs.',
            content: [
              'Every unnecessary word dilutes the words that matter. Read drafts aloud to hear clumsy cadence immediately.',
            ],
            resources: [],
          },
        ],
      },
      {
        id: 'c4-m2',
        title: 'Module 2 · Editing with Precision',
        description: 'Turn good drafts into memorable writing.',
        lessons: [
          {
            id: 'c4-l3',
            title: 'The Three-Pass Revision Method',
            duration: '13:15',
            type: 'document',
            summary: 'Separate structural editing from sentence polish and proofreading.',
            content: [
              'Never polish grammar on a paragraph you might delete. Fix structure first, clarity second, rhythm third.',
            ],
            resources: [
              {
                id: 'r43',
                title: 'Line Editing Checklist.pdf',
                type: 'pdf',
                size: '460 KB',
                url: '#resource-editing',
              },
            ],
          },
          {
            id: 'c4-l4',
            title: 'Publishing Your Final Piece',
            duration: '10:05',
            type: 'text',
            summary: 'Format headings, callouts, and summaries for effortless scanning.',
            content: [
              'Good formatting acts like road signs—guiding skimmers and deep readers alike.',
            ],
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: 'c5',
    slug: 'ai-learning-workflows',
    title: 'AI-Assisted Learning & Study Systems',
    subtitle: 'Use AI ethically as a tutor, quiz partner, and research synthesizer.',
    category: 'AI & Productivity',
    instructorId: 'inst-2',
    instructor: 'Marcus Chen',
    instructorTitle: 'Lead Data Scientist',
    duration: '3 weeks',
    level: 'Beginner',
    isFree: true,
    price: 0,
    priceLabel: 'Free',
    rating: 4.9,
    reviewsCount: 164,
    students: '1.5k',
    image: '/images/course-data.png',
    description:
      'Discover practical frameworks for turning AI into an active study coach—generating Socratic practice questions, summarizing dense papers, and checking blind spots.',
    objectives: [
      'Design structured prompts for Socratic tutoring rather than passive copying',
      'Verify sources and spot hallucinations during academic research',
      'Build spaced-repetition study decks in minutes',
    ],
    totalLessons: 3,
    featured: false,
    status: 'published',
    modules: [
      {
        id: 'c5-m1',
        title: 'Module 1 · Active Recall with AI',
        description: 'Turn AI into a personal practice coach.',
        lessons: [
          {
            id: 'c5-l1',
            title: 'Prompting for Deep Understanding',
            duration: '11:30',
            type: 'video',
            videoTitle: 'From answer-seeking to guided mastery',
            summary: 'Learn the 4-part tutor prompt formula.',
            content: [
              'Ask AI to quiz you one question at a time and wait for your explanation before revealing hints.',
            ],
            resources: [
              {
                id: 'r51',
                title: 'AI Study Prompt Pack.pdf',
                type: 'pdf',
                size: '680 KB',
                url: '#resource-ai-prompts',
              },
            ],
          },
          {
            id: 'c5-l2',
            title: 'Verification & Critical Thinking',
            duration: '09:50',
            type: 'text',
            summary: 'Cross-check claims against primary texts and peer-reviewed sources.',
            content: [
              'Treat AI summaries as a starting index, never the final authority.',
            ],
            resources: [],
          },
          {
            id: 'c5-l3',
            title: 'Building Weekly Review Loops',
            duration: '12:15',
            type: 'document',
            summary: 'Combine spaced repetition with project reflection notes.',
            content: [
              'A 20-minute Friday synthesis locks concepts into long-term memory.',
            ],
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: 'c6',
    slug: 'modern-product-strategy',
    title: 'Modern Product Strategy',
    subtitle: 'Connect customer value, roadmaps, and measurable outcomes.',
    category: 'Business',
    instructorId: 'inst-1',
    instructor: 'Nadia Rahman',
    instructorTitle: 'Principal Product Designer',
    duration: '6 weeks',
    level: 'Advanced',
    isFree: false,
    price: 79,
    priceLabel: '₹79',
    rating: 4.8,
    reviewsCount: 132,
    students: '840',
    image: '/images/course-leadership.png',
    description:
      'Bridge the gap between ambitious vision and quarterly execution. Learn outcome-based roadmapping, prioritization trade-offs, and product metrics.',
    objectives: [
      'Define North Star metrics aligned to sustainable customer value',
      'Evaluate roadmap bets with structured impact vs confidence scoring',
      'Communicate strategic trade-offs clearly to engineering and leadership',
    ],
    totalLessons: 3,
    featured: false,
    status: 'published',
    modules: [
      {
        id: 'c6-m1',
        title: 'Module 1 · Strategy Foundations',
        description: 'Focus scarce team energy where it compounds.',
        lessons: [
          {
            id: 'c6-l1',
            title: 'Outcomes Over Feature Lists',
            duration: '15:00',
            type: 'video',
            videoTitle: 'Reframing your roadmap around learner outcomes',
            summary: 'Move away from date-driven feature factories.',
            content: [
              'Roadmaps should express hypotheses about user value, not permanent promises of output.',
            ],
            resources: [],
          },
          {
            id: 'c6-l2',
            title: 'Prioritization Trade-offs',
            duration: '14:15',
            type: 'text',
            summary: 'How to say no with data and empathy.',
            content: [
              'Strategy is defined as much by what you deliberately defer as what you ship.',
            ],
            resources: [],
          },
          {
            id: 'c6-l3',
            title: 'Quarterly Strategy Memo',
            duration: '16:40',
            type: 'document',
            summary: 'Walk through an annotated 2-page product strategy brief.',
            content: [
              'Use crisp metrics, target segment clarity, and explicit non-goals.',
            ],
            resources: [],
          },
        ],
      },
    ],
  },
]
