import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('the homepage avoids unsupported launch claims', async () => {
  const html = await readFile('site/index.html', 'utf8');
  assert.doesNotMatch(html.toLowerCase(), /registered charity|501\(c\)\(3\)|meals served:\s*[1-9]/);
});
