import * as esbuild from 'esbuild';

const entries = [
  { name: 'index', input: 'src/index.js' },
  { name: 'settings', input: 'src/panels/settings.js' },
  { name: 'habit-view', input: 'src/panels/habit-view.js' },
];

await Promise.all(
  entries.map(({ name, input }) =>
    esbuild.build({
      entryPoints: [input],
      outfile: `docs/js/${name}.js`,
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: ['es2020'],
      minify: true,
      loader: { '.css': 'css' },
      logLevel: 'info',
    }),
  ),
);

console.log('Built IIFE bundles to docs/js/');
