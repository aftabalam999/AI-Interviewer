/**
 * services/textExtraction.service.js — plain text from PDF, DOC and DOCX.
 */

const pdf = require('pdf-parse');
const WordExtractor = require('word-extractor');

const MAX_RESUME_CHARS = 8000;

const extractResumeText = async (buffer, mimeType) => {
  let text;
  if (mimeType === 'application/pdf') {
    // pdf-parse misreads Buffers that share memory with others, so hand it a copy
    text = (await pdf(new Uint8Array(buffer))).text;
  } else {
    // word-extractor reads both legacy .doc and .docx
    text = (await new WordExtractor().extract(buffer)).getBody();
  }
  return (text || '').trim().slice(0, MAX_RESUME_CHARS) || null;
};

module.exports = { extractResumeText, MAX_RESUME_CHARS };
