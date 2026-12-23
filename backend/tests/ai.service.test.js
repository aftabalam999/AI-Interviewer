const mockCreate = jest.fn();
const mockFindOne = jest.fn();

jest.mock('../src/config/groq', () => ({ chat: { completions: { create: mockCreate } } }));
jest.mock('../src/config/logger', () => ({ warn: jest.fn(), error: jest.fn(), info: jest.fn() }));
jest.mock('../src/models/SystemPrompt.model', () => ({ findOne: mockFindOne }));
jest.mock('../src/services/rag.service', () => ({ extractContextViaRAG: async () => 'React, Node.js' }));

const ai = require('../src/services/ai.service');

const reply = (data) => mockCreate.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(data) } }] });
const answer = { questionText: 'What is a closure?', answerText: 'A function with its scope', expectedKeywords: ['scope'], jobTitle: 'Dev' };

beforeEach(() => {
  mockCreate.mockReset();
  mockFindOne.mockReset().mockResolvedValue(null);
});

describe('evaluateAnswer', () => {
  test('falls back to the default when the stored prompt never shows the answer', async () => {
    mockFindOne.mockResolvedValue({ content: 'Compare the resume with the job description.' });
    reply({ score: 7, feedback: 'ok' });
    await ai.evaluateAnswer(answer);
    const prompt = mockCreate.mock.calls[0][0].messages[0].content;
    expect(prompt).toContain(answer.questionText);
    expect(prompt).toContain(answer.answerText);
  });

  test('keeps scores inside 0-10', async () => {
    reply({ score: 85, feedback: 'ok' });
    expect((await ai.evaluateAnswer(answer)).score).toBe(10);
  });

  test('rejects a reply without a score instead of scoring 0', async () => {
    reply({ feedback: 'ok' });
    await expect(ai.evaluateAnswer(answer)).rejects.toThrow('no score');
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
