import {execFileSync} from 'node:child_process';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {projects, registeredFigures} from './projects.mjs';

const dir = await mkdtemp(join(tmpdir(), 'figure-check-'));
try {
  const env = {...process.env, FIGURE_OUTPUT_URL: pathToFileURL(dir + '/').href};
  for (const project of projects) {
    execFileSync(process.execPath, [project.generator], {env, stdio: 'inherit'});
  }
  for (const {key, output} of registeredFigures()) {
    const generated = await readFile(join(dir, key + '.svg'));
    if (!generated.equals(await readFile(output))) {
      throw Error('Figure differs from reviewed asset: ' + output);
    }
    console.log('Verified', key);
  }
} finally {
  await rm(dir, {recursive: true, force: true});
}
