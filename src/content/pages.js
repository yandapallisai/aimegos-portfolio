// Content for the About and Services pages, taken from the original
// aimegos.com pages (crawl in crawl/aimegos). Each page: a hero (with its 3D
// scene) plus an ordered list of typed sections rendered by PageSections.

import { ABOUT, SERVICES, DIAGNOSTIC, HOW_WE_WORK } from './siteContent';
import ARTICLES from './articles.json';

const IMG = 'https://aimegos.com/wp-content/uploads';
const DIAG = '/services/ai-trust-diagnostic/';

// Article titles in the crawl are often lower case: tidy them for display.
const SMALL = new Set(['a', 'an', 'and', 'the', 'of', 'to', 'in', 'for', 'on', 'with', 'or', 'vs', 'at', 'by']);
const titleCase = (t) =>
  t.replace(/\S+/g, (w, i) => {
    if (/^(ai|hcos|ceo|roi)$/i.test(w)) return w.toUpperCase();
    if (/[A-Z]/.test(w.slice(1))) return w; // keep existing caps (AiMegos, ChatGPT)
    if (i > 0 && SMALL.has(w.toLowerCase())) return w.toLowerCase();
    return w[0].toUpperCase() + w.slice(1);
  });
const MOTIF_BY_CATEGORY = {
  'Human-first AI': 'network',
  'Leadership and Trust': 'flow',
  Podcast: 'wave',
  'The Aimegos process': 'bars',
};
const fmtDate = (d) => new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
const ARTICLE_CARDS = ARTICLES.map((a) => ({
  title: titleCase(a.title),
  kicker: a.category || 'Insight',
  category: a.category || 'Insight',
  meta: `${a.category || 'Insight'} · ${fmtDate(a.date)}`,
  motif: MOTIF_BY_CATEGORY[a.category] || 'orbits',
  href: a.url,
  cta: 'Read on aimegos.com',
}));
const ARTICLE_FILTERS = [...new Set(ARTICLE_CARDS.map((a) => a.category))];

export const PAGES = {
  '/about/': {
    scene: 'collective',
    story: [
      { label: 'Different minds', text: 'Neurodiversity, creativity, play, and different ways of thinking are strategic assets.' },
      { label: 'AI + Amigo', text: 'Amigo means friend, ally, or trusted companion. The future is not humans versus AI.' },
      { label: 'Collective intelligence', text: 'It is humans working with AI, and with each other.' },
    ],
    hero: {
      eyebrow: 'About AiMegos',
      title: 'The future of intelligence is collective.',
      body: 'AiMegos exists to help humans, teams, and AI work together with more trust, creativity, and clarity.',
      buttons: [
        { label: 'Explore Our Services', to: '/services/', primary: true },
        { label: 'Meet the team', to: '/about/#team' },
      ],
    },
    sections: [
      { type: 'split', eyebrow: 'Our Name', title: ABOUT.nameTitle, body: ABOUT.name },
      { type: 'numbered', eyebrow: 'What We Believe', items: ABOUT.believe },
      { type: 'list', eyebrow: 'What We Do', title: ABOUT.doTitle, items: ABOUT.do },
      {
        type: 'cards',
        eyebrow: 'Our Methodologies',
        title: ABOUT.methodsTitle,
        cols: 4,
        items: ABOUT.methods.map((m) => ({
          title: m.name,
          text: m.text,
          to: m.name === 'Human Cognitive Operating System' ? '/about/hcos-framework/' : undefined,
          cta: m.name === 'Human Cognitive Operating System' ? 'Explore HCOS' : undefined,
        })),
      },
      {
        type: 'split',
        eyebrow: 'Our Collective',
        title: 'Different minds. Shared purpose.',
        body: [
          'We are not a one-way consultancy with a fixed playbook. AiMegos is a collective of people who see patterns across leadership, culture, technology, communication, design, learning, trust, and change.',
          'That matters because AI transformation is not just a technology project. It changes how people think, decide, create, communicate, and collaborate. Our work is built for that full human reality.',
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Why Choose Us',
        title: 'Cognitive diversity is our operating advantage.',
        cols: 4,
        items: [
          { title: 'Not one way of thinking', text: 'We approach challenges from multiple perspectives, which helps teams find clearer strategies, better systems, and unexpected solutions.' },
          { title: 'People make possibility', text: 'AI is powerful, but people create trust, imagination, judgement, empathy, and meaning. We design AI adoption around those strengths.' },
          { title: 'Commercial creativity', text: 'We balance strategic discipline with creative play, so ideas do not stay abstract. They become workflows, decisions, programs, and measurable change.' },
          { title: 'Experience in action', text: 'Our team brings experience across leadership, education, automation, ethics, brand, SEO, storytelling, culture, and transformation.' },
        ],
      },
      {
        type: 'stats',
        items: [
          { value: '26+', label: 'Industry sectors' },
          { value: '10k+', label: 'Clients and participants' },
          { value: '50k+', label: 'Learning and training interactions' },
          { value: '90+', label: 'Years of collective experience' },
        ],
      },
      {
        type: 'team',
        id: 'team',
        eyebrow: 'Meet The Team',
        title: 'Exceptional people for complex change.',
        body: 'Each person brings a different lens to human-first AI, leadership, creativity, trust, and transformation.',
        items: [
          {
            name: 'Lisa Galea',
            country: 'AUS',
            role: 'Founder, AI and behavioural science strategist, leadership and communication expert.',
            tagline: 'Making 1 + 1 = 3',
            bio: 'For over 25 years, Lisa has been designing experiences, brands and events that change how people think, feel and act, from global names like Sotheby’s, Toyota and Penfolds to start-ups bringing new ideas into the world. She holds a Master’s in the behavioural science of advertising, is trained in Brené Brown’s Dare to Lead™ method, and now helps teams harness AI in a way that amplifies their humanity, not replaces it.',
            expertise: [
              'Creative Alchemist: behavioural science, AI-driven strategy and brand psychology',
              'Award-winning speaker, Dare to Lead™ facilitator, business mentor and corporate trainer',
              'Founder of Australia’s first Creative Leadership Retreat',
            ],
            img: `${IMG}/2024/09/lisa-galea-ai-leadership-founder-aimegos-app.jpg`,
          },
          {
            name: 'Dr Lesley Petersen',
            country: 'NZ',
            role: 'Mentor education, programme design, and culture transformation specialist.',
            tagline: 'The mentoring specialist who makes the tough stuff easier',
            bio: 'Dr Lesley Petersen is a global expert in mentoring, emotional intelligence, and difficult conversations, helping leaders cultivate trust, resilience, and growth. From government agencies to enterprise teams, she has spent over two decades designing mentorship programs that change workplace cultures.',
            expertise: [
              'Leadership mentoring programs, talent retention, emotional intelligence, and culture transformation',
              'Co-creator of the Ascend Leadership Core Skill Program and the Hope mentor companion bot',
              'Integrity, empowerment, and building spaces where people actually want to work',
            ],
            img: `${IMG}/2024/09/dr-lesley-petersen-mentoring-expert-core-leadership-img.jpg`,
          },
          {
            name: 'Vamsi Kethu',
            country: 'USA',
            role: 'Head of automation and AI, AI architect, and future of work strategist.',
            tagline: 'Tech meets human ingenuity',
            bio: 'As Head of Automation & AI at AiMegos, Vamsi leads AI-powered transformation that prioritises efficiency, ethics, and impact. With over 16 years in IT and automation across finance, banking, insurance, retail, and federal sectors, he makes sure AI enhances, rather than replaces, human intelligence.',
            expertise: [
              'AI & ML architect: scalable AI for automation, predictive analytics, and digital transformation',
              'DevOps & automation with Microsoft Power Platform, Copilot Studio, and Azure AI',
              'Ethical AI advocate: secure, fair, inclusive, and regulation-ready systems',
            ],
            img: `${IMG}/2025/02/aimegos-ai-team-vamsi-kethu-head-ai-dev-w.jpg`,
          },
          {
            name: 'Kate Crocker',
            country: 'AUS',
            role: 'Dark patterns specialist, legal UX expert, and ethical AI advocate.',
            tagline: 'Cleaning up the internet, one dark pattern at a time',
            bio: 'With over 20 years of legal expertise, Kate has evolved from a workplace lawyer into one of Australia’s leading dark pattern consultants. She merges legal design, AI-powered content strategies, and UX best practice to help brands create digital experiences that are compliant, accessible, and trustworthy.',
            expertise: [
              'Dark patterns audits that turn deceptive UX into trust-building opportunities',
              'Legal design & compliance: legal jargon made user-friendly and sound',
              'SEO & AI content strategy that ranks without manipulative tactics',
            ],
            img: `${IMG}/2024/08/aimegos-leadership-team-Kate-Crocker.jpg`,
          },
          {
            name: 'Kara Stokes',
            country: 'AU',
            role: 'Storytelling strategist and brand messaging specialist.',
            tagline: 'Storytelling strategist',
            expertise: ['Storytelling strategy', 'Brand messaging'],
            img: `${IMG}/2026/03/1773899125479.jpg`,
          },
          {
            name: 'Rachel Amies',
            country: 'AU',
            role: 'AI and SEO specialist, speaker, and advocate for a human-first approach to AI.',
            tagline: 'AI and SEO specialist',
            expertise: ['AI and SEO', 'Speaking', 'Human-first AI advocacy'],
            img: `${IMG}/2026/04/Rachel-Amies-Aimegos.jpg`,
          },
        ],
      },
      {
        type: 'split',
        eyebrow: 'Our Mission',
        title: 'Leadership that can travel across borders, sectors, and ways of thinking.',
        body: [
          'Our broader mission is to help leaders build capability, confidence, and trust in a world being reshaped by AI. We believe better systems begin with better human understanding.',
          'That is why our work keeps returning to the same core idea: AI should make people more capable, more connected, and more ready to create meaningful change.',
        ],
      },
      {
        type: 'cta',
        eyebrow: 'Start With Clarity',
        title: 'If you are navigating AI, change, or team uncertainty, begin with the Diagnostic.',
        button: { label: 'Book the Diagnostic', to: DIAG },
      },
    ],
  },

  '/about/hcos-framework/': {
    scene: 'cognition',
    story: [
      { label: 'Self-Awareness & Cognitive Profiling', text: 'Focus: Know thyself.' },
      { label: 'Behavioural Insights & Bias Reboot', text: 'Focus: Rewire thinking.' },
      { label: 'Inclusive Communication & Team Diversity', text: 'Focus: Upgrade to inclusive leadership.' },
      { label: 'Adaptive Thinking & Continuous Learning', text: 'Focus: Stay agile.' },
    ],
    hero: {
      eyebrow: 'Human Cognitive Operating System',
      title: 'Upgrade how leaders think, decide, and engage.',
      body: 'The Human Cognitive Operating System is an AiMegos methodology for developing leaders from the inside out. It uses neuroscience, behavioural science, emotional intelligence, and cognitive diversity to help teams lead with more trust, clarity, and adaptive intelligence.',
      buttons: [
        { label: 'Start With the Diagnostic', to: DIAG, primary: true },
        { label: 'See the framework', to: '/about/hcos-framework/#framework' },
      ],
    },
    sections: [
      {
        type: 'split',
        eyebrow: 'The problem',
        title: 'The high cost of outdated leadership.',
        body: [
          'Traditional leadership models are struggling in a world shaped by complexity, AI, cognitive load, rapid change, and diverse ways of thinking. The result is not just a people problem. It affects performance, innovation, retention, and trust.',
        ],
      },
      {
        type: 'stats',
        items: [
          { value: '7%', label: 'Poor leadership can cost up to 7% of annual sales.' },
          { value: '35%', label: 'Some employees have left a job they loved because of a bad boss.' },
          { value: '$500B', label: 'Disengagement from poor management carries massive economic cost.' },
        ],
      },
      {
        type: 'cards',
        id: 'framework',
        eyebrow: 'The framework',
        title: 'The HCOS Upgrade Framework.',
        lead: 'A structured four-step method for upgrading the cognitive and emotional patterns that shape leadership behaviour.',
        cols: 2,
        numbered: true,
        items: [
          { title: 'Self-Awareness & Cognitive Profiling', kicker: 'Focus: Know thyself.', text: 'Leaders identify their cognitive profile, decision patterns, emotional triggers, and unconscious biases.', list: ['Cognitive self-assessment', 'Emotional intelligence audit', 'Personalised coaching around strengths and blind spots'] },
          { title: 'Behavioural Insights & Bias Reboot', kicker: 'Focus: Rewire thinking.', text: 'Leaders learn to identify and counteract common cognitive biases that create poor decisions or narrow thinking.', list: ['Bias training', 'Decision simulations', 'Habits that invite dissent and wider perspective'] },
          { title: 'Inclusive Communication & Team Diversity', kicker: 'Focus: Upgrade to inclusive leadership.', text: 'Personal insight becomes outward practice through better listening, communication, coaching, and team design.', list: ['Adaptive communication', 'Team cognitive landscape mapping', 'Leader-as-coach practices'] },
          { title: 'Adaptive Thinking & Continuous Learning', kicker: 'Focus: Stay agile.', text: 'The upgrade becomes sustainable through growth mindset, systems thinking, feedback loops, and ongoing learning.', list: ['Growth mindset', 'Systems thinking', 'AI-supported coaching and feedback'] },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'The impact',
        title: 'Better leadership creates measurable change.',
        cols: 3,
        items: [
          { title: 'Higher Profitability', text: 'Highly engaged teams, shaped by better leadership, are more likely to deliver stronger commercial outcomes.' },
          { title: 'Increased Innovation', text: 'Cognitively diverse teams are better positioned to solve problems, capture opportunities, and create new value.' },
          { title: 'Better Decisions', text: 'Inclusive teams make stronger business decisions by reducing bias and widening the available intelligence in the room.' },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Examples',
        title: 'How HCOS shows up in practice.',
        cols: 3,
        items: [
          { title: 'Breaking the Echo Chamber', text: 'A leadership team with similar thinking styles learns to value cognitive diversity, invite unconventional ideas, and rebuild innovation habits.' },
          { title: 'The Emotionally Intelligent Turnaround', text: 'A technically strong manager develops emotional intelligence, active listening, and stress-aware leadership to improve trust and team performance.' },
          { title: 'AI-Augmented Leadership', text: 'A leader uses AI-supported coaching and delegation practices to reduce bottlenecks, increase ownership, and grow leadership capacity in the team.' },
        ],
        note: 'AiMegos application: HCOS supports the AiMegos approach to AI adoption by helping leaders understand the human system beneath the technology system.',
      },
      {
        type: 'cta',
        eyebrow: 'Where this fits',
        title: 'HCOS is part of how AiMegos designs human-first AI adoption.',
        body: 'It helps leaders build the self-awareness, trust, communication, and adaptive thinking needed before AI can become useful, ethical, and sustainable inside a team.',
        button: { label: 'Book an AI Trust & Readiness Diagnostic', to: DIAG },
      },
    ],
  },

  '/services/': {
    scene: 'pathways',
    story: [
      { label: 'AI Trust & Readiness Diagnostic', text: 'Find the safest, smartest first step for AI in your business.' },
      { label: 'AI Lift Off', text: 'Build shared AI language, confidence, and practical first-use workflows.' },
      { label: 'Nexus', text: 'Turn AI readiness into workflows, agents, governance, and measurable adoption.' },
      { label: 'Leadership Offsites & Training Days', text: 'Human-first leadership, trust, communication, and AI culture training.' },
      { label: 'Tokenomi Brand Intelligence', text: 'Turn brand strategy, voice, and content rules into a clearer creative system.' },
    ],
    hero: {
      eyebrow: 'AiMegos Services',
      title: 'Build AI capability without losing human trust.',
      body: 'We help leaders and teams adopt AI with clarity, confidence, and practical systems that work with people, not against them.',
      buttons: [
        { label: 'Book an AI Trust & Readiness Diagnostic', to: DIAG, primary: true },
        { label: 'Explore the Pathways', to: '/services/#pathways' },
      ],
    },
    sections: [
      { type: 'split', eyebrow: 'Start With Trust', title: SERVICES.trustTitle, body: SERVICES.trustBody },
      {
        type: 'pathways',
        id: 'pathways',
        eyebrow: 'Choose Your Pathway',
        title: SERVICES.pathwaysTitle,
        items: SERVICES.pathways.map((p) => ({ ...p, to: p.target === 'diagnostic' ? DIAG : undefined })),
      },
      {
        type: 'strip',
        id: 'explore',
        eyebrow: 'Explore',
        title: 'Every way to work with AiMegos.',
        lead: 'Drag, swipe or use the arrows to browse. Filter by pathways or experiences, or switch to the grid.',
        filters: ['Pathways', 'Experiences'],
        items: [
          { title: 'AI Trust Diagnostic', kicker: 'Pathway', category: 'Pathways', meta: 'Find the safest, smartest first step for AI', motif: 'scan', to: DIAG, cta: 'View the Diagnostic' },
          ...SERVICES.pathways.slice(1).map((p, i) => ({
            title: p.name,
            kicker: 'Pathway',
            category: 'Pathways',
            meta: `Best for ${p.bestFor.replace(/\.$/, '')}`,
            motif: ['orbits', 'network', 'flow', 'bars'][i],
            to: '/services/#pathways',
            cta: 'See the pathway',
          })),
          { title: 'AI Insights', kicker: 'Experience', category: 'Experiences', meta: 'Ideas and tools for leaders in the age of AI', motif: 'wave', to: '/services/ai-insights/', cta: 'Read the insights' },
          { title: 'Ember & Edge Retreat', kicker: 'Experience', category: 'Experiences', meta: 'A 3-day strategic reset in the Byron hinterland', motif: 'ridge', to: '/services/event-retreat/', cta: 'See the retreat' },
          { title: 'Learning Labs', kicker: 'Experience', category: 'Experiences', meta: 'Hands-on, done-with-you AI workshops', motif: 'bars', to: '/services/learning-labs/', cta: 'Explore the labs' },
        ],
      },
      { type: 'steps', eyebrow: 'How We Work', title: HOW_WE_WORK.title, items: HOW_WE_WORK.steps },
      {
        type: 'cta',
        eyebrow: 'Start With Clarity',
        title: HOW_WE_WORK.closingTitle,
        body: HOW_WE_WORK.closing,
        button: { label: 'Book an AI Trust & Readiness Diagnostic', to: DIAG },
      },
    ],
  },

  '/services/ai-trust-diagnostic/': {
    scene: 'scan',
    story: [
      { label: 'People & pressure points', text: 'Business goals, current AI use and confidence levels.' },
      { label: 'Trust risks & resistance', text: 'Where people feel confused, replaced, judged, exposed, or overloaded.' },
      { label: 'Workflow friction & cognitive load', text: 'Leadership alignment, decision rights, governance and boundaries.' },
      { label: 'A clear next decision', text: 'Quick wins, a trust risk map, and a suggested 90-day direction.' },
    ],
    hero: {
      eyebrow: DIAGNOSTIC.eyebrow,
      title: DIAGNOSTIC.title,
      body: DIAGNOSTIC.body,
      buttons: [
        { label: 'Book the Diagnostic', to: '#contact', primary: true },
        { label: 'See the investment', to: '/services/ai-trust-diagnostic/#investment' },
      ],
    },
    sections: [
      { type: 'split', eyebrow: 'Why This Matters', title: DIAGNOSTIC.whyTitle, body: DIAGNOSTIC.why },
      { type: 'list', eyebrow: 'Who It Is For', title: DIAGNOSTIC.forTitle, items: DIAGNOSTIC.forList },
      { type: 'list', eyebrow: 'What We Review', title: DIAGNOSTIC.reviewTitle, items: DIAGNOSTIC.review, twoCol: true },
      { type: 'list', eyebrow: 'What You Receive', title: DIAGNOSTIC.receiveTitle, items: DIAGNOSTIC.receive, twoCol: true },
      {
        type: 'table',
        id: 'investment',
        eyebrow: 'Investment',
        title: DIAGNOSTIC.investmentTitle,
        head: ['Level', 'Indicative Investment', 'Best For'],
        rows: DIAGNOSTIC.levels.map((l) => [l.level, l.price, l.bestFor]),
      },
      {
        type: 'cta',
        eyebrow: 'Start With Clarity',
        title: DIAGNOSTIC.closing,
        button: { label: 'Book the Diagnostic', to: '#contact' },
      },
    ],
  },

  '/services/ai-insights/': {
    scene: 'insights',
    story: [
      { label: 'Human-First AI', text: 'Practical thinking on AI adoption, confidence, ethics, governance, and useful implementation.' },
      { label: 'Leadership & Trust', text: 'Psychological safety, communication, decision-making, culture, and leading through complexity.' },
      { label: 'Neuro-Inclusive Work', text: 'Cognitive diversity, accessibility, creativity, and leadership intelligence.' },
      { label: 'Creative Systems', text: 'Playfulness, innovation, brand intelligence, and design-led problem solving.' },
    ],
    hero: {
      eyebrow: 'AiMegos insights',
      title: 'Thinking for human-first AI leaders.',
      body: 'Ideas, tools, and perspectives for leaders building trust, capability, and better systems in the age of AI.',
      buttons: [
        { label: 'Book an AI Trust & Readiness Diagnostic', to: DIAG, primary: true },
        { label: 'Read the articles', to: '/services/ai-insights/#articles' },
      ],
    },
    sections: [
      {
        type: 'split',
        eyebrow: 'More than tool tips',
        title: 'AI is changing how organisations think, decide, create, communicate, and grow.',
        body: [
          'The AiMegos Insights library is for leaders who want more than tool tips. It explores the human side of AI adoption: trust, culture, creativity, neuro-inclusive leadership, workflows, and practical transformation.',
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Content Categories',
        title: 'Explore by theme.',
        cols: 3,
        items: [
          { title: 'Human-First AI', text: 'Practical thinking on AI adoption, confidence, ethics, governance, and useful implementation.', kicker: 'Route to: Diagnostic, AI Lift Off, Nexus' },
          { title: 'Leadership & Trust', text: 'Psychological safety, communication, decision-making, culture, and leading through complexity.', kicker: 'Route to: Leadership Offsites & Training Days' },
          { title: 'Neuro-Inclusive Work', text: 'Cognitive diversity, accessibility, creativity, and leadership intelligence.', kicker: 'Route to: AI Lift Off, Leadership Offsites' },
          { title: 'Creative Systems', text: 'Playfulness, innovation, brand intelligence, content consistency, and design-led problem solving.', kicker: 'Route to: Tokenomi Brand Intelligence' },
          { title: 'AiMegos Updates', text: 'Workshops, events, product updates, proof, case studies, and practical resources.', kicker: 'Route to: Services or relevant offer' },
        ],
      },
      {
        type: 'strip',
        id: 'articles',
        eyebrow: 'Articles & Podcast',
        title: 'Latest insights.',
        lead: 'Drag, swipe or use the arrows to browse. Filter by topic, or switch to the grid.',
        filters: ARTICLE_FILTERS,
        items: ARTICLE_CARDS,
      },
      {
        type: 'cta',
        eyebrow: 'Need Clarity For Your Team?',
        title: 'Start with the AI Trust & Readiness Diagnostic.',
        button: { label: 'Book the Diagnostic', to: DIAG },
      },
    ],
  },

  '/services/event-retreat/': {
    scene: 'ember',
    storyCard: false, // the story still drives the scene's mood, without the caption
    story: [
      { label: 'Day 1 · Reset', text: 'Step away from operational noise. Forest bathing, magnesium soak, fireside conversations.' },
      { label: 'Day 2 · Ember', text: 'Human-AI collaboration tools, behavioural decision frameworks, courageous leadership.' },
      { label: 'Day 3 · Edge', text: 'Clarify the decisions that matter most, and leave with a clearer direction forward.' },
    ],
    hero: {
      eyebrow: 'AI Leadership Retreat · Byron Bay',
      title: 'Ember & Edge Leadership AI Retreat',
      body: 'Three Days. Two Nights. One Power Pause. Leadership Is Changing Faster Than Most Leaders Can Think.',
      buttons: [
        { label: 'Save my Spot', to: 'https://aimegos.com/product/event-leadership-ai-retreat-byron/', primary: true },
        { label: 'What’s included', to: '/services/event-retreat/#included' },
      ],
    },
    sections: [
      {
        type: 'split',
        eyebrow: 'You can’t think outside the box when you’re working in one',
        title: 'Step away from the noise',
        body: [
          'Join a private gathering of founders and executives in the Byron hinterland to reset your thinking and navigate the future of leadership in the age of AI.',
          'A 3-day strategic reset for leaders who want clarity, creativity, and courageous decision-making.',
        ],
        facts: [
          { label: 'Where', value: 'Private Property, Byron Hinterland. Approx. 25 minutes from Ballina or Gold Coast Airport' },
          { label: 'Group', value: 'Limited to 10 participants' },
          { label: 'Price', value: '$5495' },
          { label: 'Early Bird', value: 'Wild Ones save $1,500' },
        ],
      },
      {
        type: 'duo',
        items: [
          {
            eyebrow: 'The Problem',
            title: 'Today’s business leaders are overloaded with information',
            body: ['Busy is the norm and rarely do they get time to think.'],
            list: ['Constant meetings', 'Constant decisions', 'Constant pressure.'],
            after: 'Meanwhile AI is reshaping business faster than most leaders can adapt. The real leadership challenge today is not information. It is clarity.',
          },
          {
            eyebrow: 'The Promise',
            title: 'Are you ready to master how to do less and achieve more?',
            body: ['Ember & Edge is designed to help leaders:'],
            list: ['Make clearer strategic decisions', 'Navigate AI transformation with confidence', 'Strengthen trust inside their teams', 'Reconnect with creative thinking'],
            after: 'This is not a conference. It’s a thinking environment for leaders.',
          },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'The Art of Spacious Intelligence',
        title: 'Strategic Thinking Reset for Leaders in the AI Age',
        cols: 3,
        items: [
          { title: 'The Heart', kicker: 'Braving Trust, Building Courage', text: 'Dare to Lead™ inspired work that strips away armour and strengthens relational intelligence.' },
          { title: 'The Head', kicker: 'Better Questions, Better Decisions', text: 'Behavioural economics, System 1 & System 2 thinking, and clarity without reactivity. (Kahneman, COM-B Model)' },
          { title: 'The Horizon', kicker: 'AI as Catalyst, Not Replacement', text: 'You’ll explore human-first AI tools infused with behavioural design and ethical nudgetech to amplify innovation and holistic growth.' },
        ],
      },
      {
        type: 'gallery',
        eyebrow: 'Your Space',
        title: 'Let nature recharge you and connection restore you.',
        body: [
          'Forget sterile conference rooms. Ember & Edge is designed to nourish your body, mind, and leadership.',
          'You’ll be guests at Sanctuary in the Pocket, a private five-acre retreat in the Byron Bay hinterland. Under starlight, we return to the oldest leadership technologies: fire, rhythm, storytelling, and shared wisdom.',
        ],
        list: ['Magnesium spa soaks for nervous system recalibration', 'Rainforest immersion for cognitive restoration', 'Plunge pool for autonomic reset', 'Open sky for perspective widening'],
        images: [
          { src: `${IMG}/2025/12/retreat-byron-nayure-creek-sancturary-in-the-pocket-drone-w.jpg`, alt: 'Sanctuary in the Pocket, Byron Bay hinterland, from above' },
          { src: `${IMG}/2025/12/leadership-reboot-woodoven-fire-byron-connection-w.jpg`, alt: 'Fireside connection at the retreat' },
          { src: `${IMG}/2025/12/retreat-byron-glamping-tents-starlight-pitch-luxury-w-1.jpg`, alt: 'Luxury glamping tents under starlight' },
        ],
      },
      {
        type: 'steps',
        eyebrow: 'What Changes in 72Hrs',
        title: 'This isn’t a wellness retreat. It’s a decision-making leadership lab wrapped in nature.',
        items: [
          { title: 'Day 1: Reset', text: 'You arrive and step away from operational noise. Forest bathing, movement & magnesium soak, welcome dinner & fireside conversations.' },
          { title: 'Day 2: Ember', text: 'Explore Leadership & AI: human-AI collaboration tools, behavioural decision frameworks, trust and courageous leadership.' },
          { title: 'Day 3: Edge', text: 'Integration. Clarify the decisions that matter most. Leave with leadership frameworks, AI thinking tools, new peer relationships and a clearer direction forward.' },
        ],
      },
      {
        type: 'list',
        id: 'included',
        eyebrow: 'Lead What’s Next',
        title: 'Everything is taken care of, so you don’t have to think about logistics, schedules, or decisions.',
        body: 'The only thing not included is your travel and transfer to the venue.',
        twoCol: true,
        items: [
          'Luxury glamping accommodation',
          'Private chef dining experiences',
          'Facilitated leadership sessions',
          'Post-retreat integration circles',
          'All Facilitation sessions with Lisa Galea MBSc and team',
          'Behavioural science + Dare to Lead™ Team trust tools',
          'Human-first AI Transformation Roadmap + GPT Playbooks and tools',
          '90-min post-retreat integration session',
          'WhatsApp cohort connection',
        ],
      },
      {
        type: 'pricing',
        eyebrow: 'Your Investment',
        title: 'Limited to Maximum 10 guests',
        lead: 'Because having the space to be heard, seen and guided matters.',
        items: [
          { tier: 'All-Inclusive', name: 'Ember & Edge AI Leadership Experience', price: '$5,475', list: ['Deposit required today: $1,500', 'Remaining $3,975 due 30 days before event start date'], cta: { label: 'Save my Spot', to: 'https://aimegos.com/product/event-leadership-ai-retreat-byron/' } },
          { tier: 'Early Bird', name: 'Wild Ones', price: '$3,975', list: ['Save $1,500', 'Payment plans can be arranged by contacting the Aimegos team directly.'], cta: { label: 'Early bird NOW Available', to: 'https://aimegos.com/product/leadership-ai-retreat-byron-early-bird/' }, featured: true },
        ],
      },
      {
        type: 'host',
        eyebrow: 'Hi, I’m Lisa',
        title: 'Creative alchemist, neuro-science nerd and the human behind Aimegos and owner of our retreat centre',
        img: `${IMG}/2026/01/lisa-galea-ai-leadership-retreat-byron-host-founder-aimegos-w.jpg`,
        name: 'Lisa Galea MBSc.',
        role: 'AI Architect & Experience Designer | Retreat Founder | Certified Dare to Lead™ Facilitator',
        body: [
          'Lisa Galea brings Brené Brown–trained leadership facilitation, AI Strategic thinking and over 20 years of behavioural science expertise to every session. The result? A retreat trusted by those at the forefront of change who value evidence as much as they value soul.',
          'Lisa has led creative strategy for brands like Toyota, Sotheby’s and Penfolds, taught behavioural science with Ogilvy, and trained with Brené Brown’s Dare to Lead™. Now? She builds spaces where AI meets humanity, and high achievers remember how to breathe again.',
        ],
      },
      {
        type: 'quotes',
        eyebrow: 'Testimonials',
        title: 'What People are Saying',
        items: [
          { quote: 'Thanks to Lisa’s expertise and vast knowledge of digital design, my business is now thriving.', name: 'Suzi Sweeny', role: 'Educator & Business Founder' },
          { quote: 'It’s a Real Sanctuary on Earth!', name: 'Mico Sundari', role: 'Retreat Leader' },
          { quote: 'Your business can’t afford for you not to do this.', name: 'Gary Cooper', role: 'Word Surgeon & Consultant, Word Surgery, Occitanie, France' },
        ],
        note: 'The promise: 100% Satisfaction Guarantee. If you don’t feel a shift, we haven’t done our job.',
      },
      {
        type: 'faq',
        eyebrow: 'FAQ',
        title: 'Future-Proof Your Leadership',
        items: [
          { q: 'What is Ember & Edge?', a: 'Ember & Edge is a 3-day Ai Dare to Lead Inspired leadership retreat in the Byron Bay Hinterland, designed for future-focused leaders who want clarity, creativity, and connection, without heavy structure or overload. The experience blends nature, fireside conversation, behavioural science, and human-first AI insight to help you reset how you think, decide, and lead.' },
          { q: 'Who is this retreat for?', a: 'Ember & Edge is for business founders, corporate innovators, executives, and senior leaders who:', list: ['Have high expectations and carry high responsibility', 'Love to connect in nature', 'Want space, not performance', 'Value intelligent conversation and premium environments'] },
          { q: 'Who’s this retreat NOT for?', a: 'This is NOT for people looking for:', list: ['Intensive workshops or packed schedules', 'Motivational hype or forced vulnerability', 'Burnout recovery framed as “fixing”'] },
          { q: 'Where is the retreat held?', a: 'Sanctuary in the Pocket, Byron Bay Hinterland, NSW. A private rainforest property with glamping tents, Bali inspired villas, fire pits, magnesium spas, pools, and walking trails.' },
          { q: 'Where are the closest airports?', a: 'Ballina Byron Gateway Airport (BNK), about a 30 minute drive, and Gold Coast Airport (OOL), an international airport with more flight options, about a 40 minute drive. Brisbane Airport (BNE) is further away (around a 2 hour drive) but is a major hub. Private Pick Up can be arranged with event concierge.' },
          { q: 'Will there be internet and phone reception?', a: 'Yes, Phone service and Starlink Internet are available. Enough for essential needs, not enough to pull you back into noise. Many guests choose to unplug more than expected.' },
          { q: 'Will there be formal AI training or technical workshops?', a: 'No. This isn’t a technical AI bootcamp. AI is explored lightly and practically, as a way to extend human thinking, not as a technical deep dive. All Ai Tools are supplied with playbooks and crafted for a joyful experience. No jargon. No overwhelm.' },
          { q: 'What about food and dietary requirements?', a: 'All meals are farm-to-table, locally sourced where possible, and designed for stable energy and cognitive flow. Meat will be served but we happily cater for gluten-free, vegetarian, vegan, and other dietary needs with advance notice (minimum 7 days).' },
          { q: 'What’s the cancellation policy?', a: 'Deposits are non-refundable but transferable. Balance refundable up to a specified period prior to the retreat. You may transfer your place to another approved participant. Full policy provided at booking.' },
          { q: 'Is this tax deductible?', a: 'Many guests claim Ember & Edge as professional development or leadership training. Receipt will be provided for tax purposes. Please check with your accountant to confirm your personal tax allowances.' },
          { q: 'Do you do group bookings?', a: 'Private and corporate Ember & Edge Ai Leadership Retreat Experiences can be arranged for leadership teams or organisations who want a tailored version of the retreat or require single day leadership offsites in the Byron Bay Hinterland. Contact curious@aimegos.com' },
        ],
      },
      {
        type: 'cta',
        eyebrow: 'Your final invitation',
        title: 'Ember & Edge will only be offered twice to the public.',
        body: 'For urgent enquiries contact us at curious@aimegos.com',
        button: { label: 'Save my Spot', to: 'https://aimegos.com/product/event-leadership-ai-retreat-byron/' },
      },
    ],
  },

  '/services/learning-labs/': {
    scene: 'build',
    story: [
      { label: 'Everyday overwhelm', text: 'Inboxes, mundane admin, and scattered tasks pulling leaders away from high-impact work.' },
      { label: 'Built with you', text: 'Hands-on, done-with-you labs: build, test, and apply AI to real work.' },
      { label: 'Organised clarity', text: 'A working AI assistant, clearer workflows, and time reclaimed.' },
    ],
    hero: {
      eyebrow: 'AI Training & Learning Labs',
      title: 'Build practical AI confidence without technical overwhelm.',
      body: 'AiMegos Learning Labs are hands-on, done-with-you workshops that help leaders and teams understand AI, build useful workflows, and turn everyday overwhelm into organised clarity.',
      buttons: [
        { label: 'Ask About AI Training', to: '#contact', primary: true },
        { label: 'Explore Learning Lab Options', to: '/services/learning-labs/#tiers' },
      ],
    },
    sections: [
      {
        type: 'split',
        eyebrow: 'Signature offer',
        title: 'Build a Bot: from email overwhelm to organised clarity.',
        body: [
          'The signature Learning Lab helps business leaders and entrepreneurs build a custom text-based GPT assistant to manage inboxes, reduce mundane admin, and reclaim time for strategic, high-impact work.',
          'Best for: business leaders and entrepreneurs who are motivated by innovation but wary of technical complexity.',
        ],
      },
      {
        type: 'pricing',
        id: 'tiers',
        eyebrow: 'Tiered service architecture',
        title: 'Choose the right level of support.',
        items: [
          { tier: 'Base', name: 'Essential Bot Building', price: '$487', list: ['3-hour interactive workshop', 'Functioning GPT bot', '6-week recording access'] },
          { tier: 'Value', name: 'Premium Experience', price: '$999', list: ['Everything in Essential Bot Building', 'Done-with-you session guidance', '6 weeks of Slack community support'], featured: true },
          { tier: 'Bundle', name: 'AI Alchemy Masterclass', price: '$2,499', list: ['Everything in Premium Experience', '2 additional advanced workshops', 'Private consultation', 'Lifetime resource access'] },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Specialised workshop modules',
        title: 'Practical labs for real business use.',
        cols: 3,
        items: [
          { title: 'Visual AI Mastery', text: 'Craft consistent brand identities and automate design techniques with clearer AI-assisted creative workflows.' },
          { title: 'AI-Driven Customer Insights', text: 'Use AI to develop more precise customer avatars, sharper customer understanding, and targeted strategies.' },
          { title: 'Prompting Power', text: 'Master advanced prompt engineering mechanics for operational efficiency, clarity, and better AI outputs.' },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Why it works',
        title: 'Learning that reduces fear and creates useful progress.',
        cols: 3,
        items: [
          { title: 'Done with you', text: 'Participants do not just hear about AI. They build, test, and apply it to real work.' },
          { title: 'Human-first pace', text: 'The labs are designed for leaders who want practical progress without jargon or technical intimidation.' },
          { title: 'Immediate usefulness', text: 'The goal is a working AI assistant, clearer workflows, and time reclaimed from repetitive tasks.' },
        ],
      },
      {
        type: 'cta',
        eyebrow: 'Related pathway',
        title: 'Need leadership alignment as well as training?',
        body: 'For executive teams, offsites, or deeper strategic transformation, AiMegos also offers Leadership Offsites & Training Days designed around trust, communication, AI culture, and reinvention.',
        button: { label: 'Explore Services', to: '/services/' },
      },
    ],
    contact: {
      eyebrow: 'Start the conversation',
      title: 'Bring practical AI confidence to your team.',
      body: 'Ask about AI Training & Learning Labs and choose the workshop format that fits your people, goals, and current level of AI confidence.',
      submit: 'Ask About AI Training',
    },
  },
};
