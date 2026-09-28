/* eslint-env node */
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import pkg from './package.json';
import { publicAppViteConfig } from '@internal/cfg-vite-public-app';
import { countryFlagsPlugin } from './vite-plugin-country-flags';

const require = createRequire(import.meta.url);

export default publicAppViteConfig({
  packageRoot: import.meta.dirname,
  packageName: pkg.name,
  entry: 'src/index.jsx',
  cssCodeSplit: false,
  overrides: {
    plugins: [
      countryFlagsPlugin(join(dirname(require.resolve('country-flag-icons/package.json')), '3x2')),
    ],
    define: {
      REACT_APP_VERSION: JSON.stringify(pkg.version),
    },
    resolve: {
      dedupe: ['@tryghost/debug'],
      alias: {
        '@tryghost/i18n/registry/portal': resolve(
          import.meta.dirname,
          '../../packages/i18n/src/registry-lujul/portal.ts',
        ),
      },
    },
    build: {
      rollupOptions: {
        external: ['react', 'react-dom', 'react/jsx-runtime'],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'ReactJSXRuntime',
          },
        },
      },
    },
    test: {
      setupFiles: './test/setup-tests.ts',
      coverage: {
        reporter: ['cobertura', 'text-summary', 'html'],
      },
    },
  },
});
