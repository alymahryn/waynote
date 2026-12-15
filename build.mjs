import { build } from 'esbuild';
import fs from 'node:fs';
await build({
  entryPoints: ['src/app.jsx'],
  outfile: 'docs/app.js',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  legalComments: 'inline',
});
fs.writeFileSync(
  'docs/credits.txt',
  [
    '@tensorpass/aiconnect/NOTICE',
    '@tensorpass/aiconnect/LICENSE',
    'react/LICENSE',
    'react-dom/LICENSE',
    'scheduler/LICENSE',
  ]
    .map((p) => fs.readFileSync('node_modules/' + p, 'utf8'))
    .join('\n'),
);
