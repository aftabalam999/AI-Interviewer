const mockCreate = jest.fn();
const mockFindOne = jest.fn();

jest.mock('../src/config/groq', () => ({ complete: mockCreate }));
jest.mock('../src/config/logger', () => ({ warn: jest.fn(), error: jest.fn(), info: jest.fn() }));
jest.mock('../src/models/SystemPrompt.model', () => ({ findOne: mockFindOne }));
jest.mock('../src/services/rag.service', () => ({ extractContextViaRAG: async () => 'React, Node.js' }));

const ai = require('../src/services/ai.service');

const reply = (data) => mockCreate.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(data) } }] });
const answer = (changes) => ({ questionText: 'What is a closure?', answerText: 'A function with its scope', expectedKeywords: ['scope'], ...changes });
const evaluate = (...answers) => ai.evaluateInterview({ jobTitle: 'Dev', answers });

beforeEach(() => {
  mockCreate.mockReset();
  mockFindOne.mockReset().mockResolvedValue(null);
});

describe('evaluateInterview', () => {
  test('falls back to the default when the stored prompt never shows the answers', async () => {
    mockFindOne.mockResolvedValue({ content: 'Question: ${questionText} Answer: ${answerText}' }); // from an older version
    reply({ results: [{ id: 1, score: 7, feedback: 'ok' }] });
    await evaluate(answer());
    const prompt = mockCreate.mock.calls[0][0].messages[0].content;
    expect(prompt).toContain('What is a closure?');
    expect(prompt).toContain('A function with its scope');
  });

  test('scores all answers with one request and matches them by number', async () => {
    reply({ results: [{ id: 2, score: 85, feedback: 'b' }, { id: '1', score: 3, feedback: 'a' }, { id: 9, score: 5 }, null], strengths: ['Clear', 7], weaknesses: 'x' });
    const result = await evaluate(answer(), answer(), answer());
    expect(result.scores).toEqual([{ score: 3, feedback: 'a' }, { score: 10, feedback: 'b' }, null]);
    expect(result.strengths).toEqual(['Clear']);
    expect(result.weaknesses).toEqual([]);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  test('splits long interviews and survives one failing part', async () => {
    const long = answer({ answerText: 'x'.repeat(9000) });
    mockCreate.mockRejectedValueOnce(new Error('down'));
    mockCreate.mockResolvedValue({ choices: [{ message: { content: JSON.stringify({ results: [{ id: 1, score: 6, feedback: '' }] }) } }] });
    const { scores } = await evaluate(long, long, long, long);
    expect(mockCreate.mock.calls.length).toBe(2);
    for (const [request] of mockCreate.mock.calls) expect(request.messages[0].content.length).toBeLessThan(11000);
    expect(scores).toEqual([null, null, null, { score: 6, feedback: '' }]);
  });

  test('rejects a reply without scores instead of scoring 0', async () => {
    reply({ feedback: 'ok' });
    await expect(evaluate(answer())).rejects.toThrow('no scores');
  });
});

describe('question types', () => {
  test('splits questions over the selected types only', () => {
    expect(ai.distributeQuestions(['technical', 'behavioral'], 9)).toEqual({ technical: 6, behavioral: 3 });
    expect(ai.distributeQuestions(['hr'], 5)).toEqual({ hr: 5 });
    const all = ai.distributeQuestions(['technical', 'behavioral', 'situational', 'hr', 'culture_fit'], 12);
    expect(Object.values(all).reduce((a, b) => a + b)).toBe(12);
    expect(all.culture_fit).toBe(2);
  });

  test('cleans up what the model returns', async () => {
    reply({ questions: [
      { questionText: 'Why us?', category: 'hr', difficulty: 'insane', expectedKeywords: 'x' },
      { questionText: '', category: 'hr' },
    ] });
    const questions = await ai.generateInterviewQuestions({ questionTypes: ['hr'], numberOfQuestions: 3 });
    expect(questions).toEqual([{ questionText: 'Why us?', category: 'hr', difficulty: 'medium', expectedKeywords: [], order: 1 }]);
  });
});

test('flattens nested parser output for the UI', async () => {
  reply({ resume: { name: 'Asha', skills: ['React'] }, job_description: { role: 'Dev' } });
  expect(await ai.parseResumeAndJD('text', '')).toEqual({ name: 'Asha', skills: ['React'], role: 'Dev' });
});
