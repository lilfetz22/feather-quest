// Rewrites package-lock.json so every package URL points at the public npm registry.
//
// Locally, npm is configured to use the CVS JFrog mirror, and npm records that mirror's
// URL in the lockfile for any package it installs. Vercel cannot reach JFrog, so its
// `npm install` fails with a 403. npm still uses your configured registry locally even
// when the lockfile says registry.npmjs.org, so the public URLs work in both places.
//
// Run after adding or upgrading a dependency:  npm run lockfile:public
import { readFileSync, writeFileSync } from 'node:fs';

const lockPath = new URL('../package-lock.json', import.meta.url);
const original = readFileSync(lockPath, 'utf8');

// Matches any Artifactory npm repo URL, e.g. https://host/artifactory/api/npm/<repo>/
const mirrorPrefix = /https:\/\/[^/"]+\/artifactory\/api\/npm\/[^/"]+\//g;
const updated = original.replace(mirrorPrefix, 'https://registry.npmjs.org/');

const count = (original.match(mirrorPrefix) ?? []).length;
if (count === 0) {
  console.log('package-lock.json already uses the public registry.');
} else {
  writeFileSync(lockPath, updated);
  console.log(`Rewrote ${count} mirror URL(s) to https://registry.npmjs.org/`);
}
