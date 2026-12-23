const { cleanContent, isEmptyContent } = require('../src/services/resumeContent.service');

test('keeps known fields and drops the rest', () => {
  const content = cleanContent({
    fullName: ' Asha ', role: 'admin', $set: { x: 1 },
    experience: [{ role: 'Dev', secret: 'x', description: ['Built A', 'Built B'] }],
    skills: [{ category: 'Languages', items: ['Go', 'Python'] }],
  });
  expect(content.fullName).toBe('Asha');
  expect(content).not.toHaveProperty('role');
  expect(content).not.toHaveProperty('$set');
  expect(content.experience[0]).toEqual({
    role: 'Dev', company: '', location: '', startDate: '', endDate: '', description: 'Built A\nBuilt B',
  });
  expect(content.skills[0].items).toBe('Go, Python');
});

test('survives broken input and limits its size', () => {
  expect(isEmptyContent(cleanContent(null))).toBe(true);
  expect(isEmptyContent(cleanContent({ experience: 'x', skills: [null, 5] }))).toBe(true);
  const big = cleanContent({ summary: 'a'.repeat(99999), experience: Array(500).fill({ role: 'x' }) });
  expect(big.summary).toHaveLength(6000);
  expect(big.experience).toHaveLength(30);
});
