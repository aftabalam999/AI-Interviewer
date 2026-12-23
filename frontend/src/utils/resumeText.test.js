import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitList, toLines, toUrl } from './resumeText.js';

test('commas inside brackets do not split a skill', () => {
  assert.deepEqual(splitList('React, AWS (EC2, S3), , Git'), ['React', 'AWS (EC2, S3)', 'Git']);
  assert.deepEqual(splitList('Go, C (89'), ['Go', 'C (89']);
});

test('only real web addresses become links', () => {
  assert.equal(toUrl('linkedin.com/in/asha?x=1'), 'https://linkedin.com/in/asha?x=1');
  assert.equal(toUrl('example.com?ref=cv'), 'https://example.com?ref=cv');
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'not a link', '']) assert.equal(toUrl(bad), null);
});

test('bullet characters are removed, hyphenated words are kept', () => {
  assert.deepEqual(toLines('• One\n- Two\nfull-stack'), ['One', 'Two', 'full-stack']);
});
