jest.mock('../src/config/cloudinary', () => ({}));
const { isReallyA } = require('../src/middleware/upload.middleware');
const Resume = require('../src/models/Resume.model');
const aiError = require('../src/utils/aiError');

const PDF = 'application/pdf';
const DOC = 'application/msword';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const bytes = (text) => Buffer.from(text, 'latin1');

test('a file has to be what it says it is', () => {
  expect(isReallyA(PDF, bytes('%PDF-1.7 ...'))).toBe(true);
  expect(isReallyA(PDF, bytes('\n\n%PDF-1.4'))).toBe(true);
  expect(isReallyA(DOC, bytes('\xD0\xCF\x11\xE0\xA1\xB1'))).toBe(true);
  expect(isReallyA(DOCX, bytes('PK\x03\x04word'))).toBe(true);
  for (const type of [PDF, DOC, DOCX]) {
    expect(isReallyA(type, bytes('<html><script>alert(1)</script>'))).toBe(false);
    expect(isReallyA(type, bytes(''))).toBe(false);
  }
});

test('lists of resumes never contain the address or the text of a file', () => {
  const json = JSON.stringify(new Resume({
    originalName: 'cv.pdf', fileUrl: 'https://secret', publicId: 'secret-id', extractedText: 'secret text', content: { a: 'secret' },
  }));
  expect(json).toContain('cv.pdf');
  expect(json).not.toContain('secret');
});

test('a busy AI is not reported as a broken one', () => {
  expect(aiError({ status: 429 }, 'x')).toMatchObject({ statusCode: 503 });
  expect(aiError(new Error('down'), 'Try again')).toMatchObject({ statusCode: 502, message: 'Try again' });
});
