/**
 * Resume builder templates, colours and sample content.
 * Template ids must match TEMPLATES in backend/src/models/BuiltResume.model.js.
 */

export const TEMPLATES = [
  { id: 'classic', name: 'Classic', tag: 'Traditional', desc: 'Traditional one-column layout. Good for corporate, finance and government jobs.' },
  { id: 'modern',  name: 'Modern',  tag: 'Tech & startups', desc: 'Coloured header and clean headings. Good for software, product and marketing roles.' },
  { id: 'sidebar', name: 'Sidebar', tag: 'Stands out', desc: 'Contact details and skills in a side column. Good for design and creative roles.' },
  { id: 'compact', name: 'Compact', tag: 'ATS friendly', desc: 'Plain and dense. Good for online application systems and long experience.' },
];

export const COLORS = ['#4f46e5', '#0f766e', '#1d4ed8', '#be123c', '#b45309', '#334155'];

const EMPTY_ITEMS = {
  experience: { role: '', company: '', location: '', startDate: '', endDate: '', description: '' },
  education:  { degree: '', school: '', location: '', startDate: '', endDate: '', description: '' },
  projects:   { name: '', tech: '', link: '', description: '' },
  skills:     { category: '', items: '' },
  sections:   { title: '', content: '' },
  links:      { label: '', url: '' },
};

export const newItem = (section) => ({ ...EMPTY_ITEMS[section] });

export const SAMPLE = {
  fullName: 'Asha Verma',
  headline: 'Software Engineer',
  email: 'asha@example.com',
  phone: '+91 90000 00000',
  location: 'Pune, India',
  links: [{ label: 'LinkedIn', url: 'https://linkedin.com/in/example' }],
  summary: 'Software engineer with four years of experience building web products used by thousands of people every day.',
  experience: [
    { role: 'Software Engineer', company: 'Example Tech', location: 'Pune', startDate: 'Jan 2023', endDate: 'Present', description: 'Built the billing dashboard in React and Node.js\nCut page load time from 4s to 1.5s\nMentored two junior developers' },
    { role: 'Junior Developer', company: 'Sample Labs', location: 'Mumbai', startDate: 'Jun 2021', endDate: 'Dec 2022', description: 'Shipped features for the customer portal\nWrote automated tests for the payments module' },
  ],
  education: [{ degree: 'B.Tech, Computer Science', school: 'Example University', location: 'Pune', startDate: '2017', endDate: '2021', description: '' }],
  projects: [{ name: 'Study Planner', tech: 'React, MongoDB', link: '', description: 'Planner app that helps students organise their week' }],
  skills: [
    { category: 'Languages', items: 'JavaScript, TypeScript, Python' },
    { category: 'Tools', items: 'React, Node.js, MongoDB, Git, Docker' },
  ],
  sections: [{ title: 'Languages', content: 'English\nHindi' }],
};
