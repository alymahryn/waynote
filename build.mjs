import { build } from 'esbuild';
import fs from 'node:fs';
await build({
  entryPoints: ['src/app.jsx'],
  outfile: 'docs/app.js',
  bundle: true,
  loader: { '.woff2': 'dataurl' },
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
    '@fontsource/caveat/LICENSE',
    '@fontsource-variable/manrope/LICENSE',
  ]
    .map((p) => fs.readFileSync('node_modules/' + p, 'utf8'))
    .join('\n'),
);
