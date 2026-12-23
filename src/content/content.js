import fadeAndCo from '../assets/fade-and-co.webp';

// All the text and links on the site, taken from Shivansh's resume. Change the words here; the sections and the 3D scene follow.
// The phone number is left out on purpose, because the site and this repository are public.
export const content = {
  profile: {
    name: 'Shivansh Bharti', role: 'Software Development Engineer 2', place: 'Mumbai, India',
    headline: 'I build backend systems, AI data pipelines and the interfaces on top of them',
    bio: 'I am a software development engineer in Mumbai, working mostly in Python with FastAPI and Django, and in Angular and React on the front end. At Equentis Wealth Advisory I build portfolio management tools, live market data services and automated trade execution. Before that, at Invento Robotics, I worked on AI data pipelines and real-time robot telemetry.',
    links: [['GitHub', 'https://github.com/ShivanshBharti'], ['LinkedIn', 'https://linkedin.com/in/shivansh-bharti'], ['Email', 'mailto:bhardhwaj1620@gmail.com']]
  },
  // layers: which layers of the 3D stack each service lights. 0 interface, 1 API, 2 data.
  services: [
    { name: 'Backend services', layers: [1] },
    { name: 'AI and data pipelines', layers: [2] },
    { name: 'Interfaces', layers: [0] }
  ],
  // Twelve headline skills, four per layer of the stack: interface, API, data and delivery.
  skills: ['JavaScript', 'TypeScript', 'Angular', 'React', 'Python', 'FastAPI', 'Django', 'WebSockets', 'PostgreSQL', 'Docker', 'Git', 'LLMs'],
  // lights: which parts of the brain and its satellites each row lights. 0 database, 1 API, 2 frontend, 3 the brain's folds.
  skillGroups: [
    { name: 'Languages', lights: [1, 2], skills: 'Python, JavaScript, TypeScript' },
    { name: 'Frameworks and APIs', lights: [1, 2], skills: 'FastAPI, Django, Angular, React, REST APIs, WebSockets, microservices' },
    { name: 'AI and data', lights: [3], skills: 'Agentic workflows, multi-agent orchestration, LLMs, vector databases, prompt engineering' },
    { name: 'Databases and tools', lights: [0], skills: 'PostgreSQL, Docker, Git, containerization, automated trigger systems' },
    { name: 'Financial systems', lights: [3], skills: 'Portfolio management, rules-based asset mapping, dynamic allocation, automated rebalancing, broker API execution, stock and market index data processing' }
  ],
  // Newest first. stat: the number inside that point, set large.
  experience: [
    { role: 'Software Development Engineer 2', company: 'Equentis Wealth Advisory', place: 'Mumbai, India', start: 'Jan 2024', end: null, points: [
      { title: 'Portfolio management', text: 'Built an internal platform using Angular and Python FastAPI to handle high-volume database operations, rules-based portfolio mapping, and dynamic asset allocation.' },
      { title: 'Market data services', stat: '30%', text: 'Developed sub-second backend services for live stock and market index data using FastAPI and multi-agent AI orchestration, reducing query latency by 30% during high-volume ingestion.' },
      { title: 'Execution automation', stat: '100%', text: 'Automated 100% of internal portfolio execution workflows through broker API integrations and event-driven notifications, supporting daily rebalancing with zero execution defects.' }] },
    { role: 'Full Stack / Backend Developer', company: 'Invento Robotics', place: 'Bangalore, India', start: 'Nov 2022', end: 'Nov 2023', points: [
      { title: 'AI data pipelines', text: 'Integrated LLMs and vector databases to transform unstructured telemetry into queryable data pipelines for AI modeling.' },
      { title: 'Deployment consistency', stat: '50%', text: 'Containerized application stacks with Docker, reducing configuration overhead by 50% and eliminating environment mismatches in production releases.' },
      { title: 'Training data collection', text: 'Built custom recorder interfaces and automated collection tools to ingest high-volume video streams for AI model optimization.' },
      { title: 'Real-time systems', text: 'Developed asynchronous Django backend components and React interfaces for uninterrupted telemetry and control between hardware endpoints and users.' }] }
  ],
  // Each project shows either an image, or steps: the stages named in its description, drawn as a diagram.
  projects: [
    { slug: 'orchestrator', name: 'Algorithmic Portfolio Orchestrator', tags: ['Python', 'FastAPI', 'Multi-agent', 'Broker APIs'], steps: [['news', 'Market news'], ['pie', 'Allocation'], ['order', 'Broker orders']],
      description: 'Built a multi-agent framework with Python FastAPI to ingest live market news, calculate rules-based asset allocations, and submit execution orders through broker APIs.' },
    { slug: 'pipeline', name: 'Containerized AI Training Pipeline', tags: ['Docker', 'Vector databases', 'LLMs'], steps: [['video', 'Capture'], ['filter', 'Clean'], ['grid', 'Structure']],
      description: 'Designed a data ingestion engine using Docker, vector databases, and LLMs to capture, clean, and structure continuous video telemetry for machine learning.' },
    { slug: 'fade', name: 'Fade & Co.', url: 'https://fade-co-sepia.vercel.app', tags: ['React', 'Three.js', 'Python', 'FastAPI', 'PostgreSQL', 'Google sign-in'], image: fadeAndCo,
      description: 'A barber appointment booking app I built over a weekend as a side project, from my own idea. Customers find a nearby salon on a map, book a barber and time slot, reschedule, or join a waitlist. Owners run bookings from a dashboard with a day calendar, walk-ins, and barbers’ hours and services.' }
  ],
  education: { school: 'Visvesvaraya Technological University', dates: '2018 – 2022', degree: 'B.E. in Electronics and Communications Engineering', grade: 'GPA 7.5/10.0, First Division Honors' },
  certificates: [['FullStack Django Developer', 'Freelance Certification, 2021'], ['Python Data Structures & Web Data', 'Coursera, 2021']]
};
