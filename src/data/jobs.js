
const jobs = [
  {
    id: 'JOB-001',
    title: 'React Developer Jr.',
    company: 'Flux IT',
    location: 'Argentina',
    workMode: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'junior',
    salary: null,
    publishedAt: '2026-12-17',
    description:
      'Join a technology team building digital solutions for companies across different industries.',
    requirements: [
      'At least 1 year of professional React experience',
      'Experience with UI components',
      'Knowledge of REST APIs',
      'Experience using Git',
    ],
    source: {
      type: 'external',
      label: 'Freehire',
      url: 'https://freehire.me/jobs/react-developer-jr-flux-it-o56j37i4',
    },
  },
  {
    id: 'JOB-002',
    title: 'Frontend Developer',
    company: 'Digital Solutions',
    location: 'Buenos Aires, Argentina',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'junior',
    salary: {
      min: 900000,
      max: 1300000,
      currency: 'ARS',
    },
    publishedAt: '2026-12-22',
    description:
      'Sample listing for a junior frontend developer interested in building modern web applications.',
    requirements: [
      'HTML, CSS and JavaScript',
      'Basic React knowledge',
      'Git fundamentals',
    ],
    source: {
      type: 'demo',
      label: 'Sample listing',
      url: null,
    },
  },
  {
    id: 'JOB-003',
    title: 'JavaScript Developer Trainee',
    company: 'Code Factory',
    location: 'Argentina',
    workMode: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'trainee',
    salary: {
      min: 650000,
      max: 850000,
      currency: 'ARS',
    },
    publishedAt: '2026-12-20',
    description:
      'Sample trainee opportunity to learn and contribute to frontend development projects.',
    requirements: [
      'Basic JavaScript knowledge',
      'HTML and CSS',
      'Willingness to learn',
    ],
    source: {
      type: 'demo',
      label: 'Sample listing',
      url: null,
    },
  },
  {
    id: 'JOB-004',
    title: 'React Frontend Developer',
    company: 'Tech Studio',
    location: 'Córdoba, Argentina',
    workMode: 'onsite',
    employmentType: 'full-time',
    experienceLevel: 'semisenior',
    salary: {
      min: 1800000,
      max: 2400000,
      currency: 'ARS',
    },
    publishedAt: '2026-12-18',
    description:
      'Sample opportunity to develop and maintain React applications in a collaborative team.',
    requirements: [
      'Strong React knowledge',
      'JavaScript ES6+',
      'REST API integration',
      'Component architecture',
    ],
    source: {
      type: 'demo',
      label: 'Sample listing',
      url: null,
    },
  },
  {
    id: 'JOB-005',
    title: 'Frontend Developer',
    company: 'Web Creators',
    location: 'Rosario, Argentina',
    workMode: 'remote',
    employmentType: 'contract',
    experienceLevel: 'junior',
    salary: null,
    publishedAt: '2026-12-15',
    description:
      'Sample remote contract opportunity focused on responsive web interfaces.',
    requirements: [
      'HTML and CSS',
      'JavaScript',
      'Responsive design',
    ],
    source: {
      type: 'demo',
      label: 'Sample listing',
      url: null,
    },
  },
]

export default jobs
