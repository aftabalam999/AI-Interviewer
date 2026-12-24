const Session = require('../src/models/Session.model');

const score = (...aiScores) => new Session({ answers: aiScores.map((aiScore) => ({ aiScore })) }).calculateOverallScore();

test('the overall score is the average of the answers', () => {
  expect(score(8, 6)).toBe(70);
  expect(score(8, 0, 0, 0)).toBe(20); // skipped answers count as 0
});

test('answers the AI could not score are left out', () => {
  expect(score(8, null)).toBe(80);
  expect(score(null)).toBe(0);
});
