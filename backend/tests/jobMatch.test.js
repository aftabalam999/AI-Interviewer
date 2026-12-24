jest.mock('../src/config/groq', () => ({}));
const { cleanAnalysis, calculateScore, contentToText } = require('../src/services/jobMatch.service');
const { cleanContent } = require('../src/services/resumeContent.service');

const RESUME = 'Built dashboards in React and\n Node.js for 4 years.\nMentored two juniors. C++ basics.';
const req = (changes) => ({ name: 'React', mustHave: true, status: 'met', evidence: 'React and Node.js', advice: '', ...changes });
const clean = (raw) => cleanAnalysis(raw, RESUME);

test('must-haves count double in the score', () => {
  expect(calculateScore([{ mustHave: true, status: 'met' }, { mustHave: false, status: 'missing' }])).toBe(67);
  expect(calculateScore([{ mustHave: true, status: 'partial' }])).toBe(50);
  expect(calculateScore([])).toBe(0);
});

test('a claim needs words that are really in the resume', () => {
  const { requirements } = clean({
    requirements: [
      req({}), // broken over two lines in the resume
      req({ name: 'Kubernetes', evidence: 'Ran Kubernetes clusters' }),
      req({ name: 'Go', evidence: '' }),
      req({ name: 'SQL', status: 'missing', evidence: 'React' }),
    ],
  });
  expect(requirements.map((r) => r.status)).toEqual(['met', 'partial', 'partial', 'missing']);
  expect(requirements.map((r) => r.evidence)).toEqual(['React and Node.js', '', '', '']);
});

test('the score of the AI is ignored', () => {
  expect(clean({ score: 99, requirements: [req({ status: 'missing' })] }).score).toBe(0);
});

test('rewrites of lines that are not in the resume are dropped', () => {
  const { rewrites } = clean({
    requirements: [req({})],
    rewrites: [
      { current: 'Mentored two juniors.', improved: 'Mentored two junior developers.', reason: 'Clearer' },
      { current: 'Led a team of 50', improved: 'Led 50 people', reason: '' },
      { current: 'Mentored two juniors.', improved: 'mentored two juniors', reason: 'same' },
      { current: 'C++ basics.', improved: '', reason: '' },
    ],
  });
  expect(rewrites).toHaveLength(1);
});

test('odd answers of the AI cannot break the page', () => {
  expect(() => clean({})).toThrow();
  expect(() => clean(null)).toThrow();
  const { requirements, rewrites, summary } = clean({
    summary: { a: 1 }, rewrites: 'x',
    requirements: [null, 'React', { name: { x: 1 } }, req({ status: 'constructor' }), req({ name: 'REACT' })],
  });
  expect(requirements).toEqual([expect.objectContaining({ name: 'React', status: 'missing' })]);
  expect(rewrites).toEqual([]);
  expect(summary).toBe('');
});

test('a resume from the builder becomes text the quotes can be found in', () => {
  const text = contentToText(cleanContent({
    fullName: 'Asha', experience: [{ role: 'Dev', company: 'X', description: 'Built A\nBuilt B' }],
    skills: [{ category: 'Tools', items: 'React, Git' }], sections: [{ title: 'Awards', content: 'Best' }],
  }));
  for (const part of ['Asha', 'Dev | X', 'Built B', 'Tools: React, Git', 'Awards', 'Best']) expect(text).toContain(part);
  expect(contentToText(cleanContent({}))).toBe('');
});
