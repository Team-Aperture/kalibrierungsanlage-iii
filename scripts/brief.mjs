// Seals the letter that lies at the back of the page (src/content/brief.ts).
//
//   node scripts/brief.mjs <pages.json> '<first word>' '<second word>'
//
// pages.json holds the sheets as the reader shows them: [["TITLE", ["row", "row", …]], …].
// Neither the words nor the text belong into this repository: whoever wants to read the
// letter has to open it. Prints what goes into BRIEF.
import { readFileSync } from 'node:fs';

const [file, ...words] = process.argv.slice(2);
if (!file || words.length !== 2) {
  console.error("node scripts/brief.mjs <pages.json> '<first word>' '<second word>'");
  process.exit(1);
}
const { build } = await import('vite');
const out = await build({
  configFile: false,
  logLevel: 'error',
  build: { ssr: 'src/ui/brief.ts', write: false, minify: false },
});
const { versiegeln } = await import(`data:text/javascript;base64,${Buffer.from(out.output[0].code).toString('base64')}`);
console.log(JSON.stringify(await versiegeln(JSON.parse(readFileSync(file, 'utf8')), words), null, 2));
