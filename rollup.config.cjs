const resolve = require('@rollup/plugin-node-resolve');
const commonjs = require('@rollup/plugin-commonjs');
const babel = require('@rollup/plugin-babel').default;
const alias = require('@rollup/plugin-alias');
const path = require('path');
const postcss = require('rollup-plugin-postcss');
const json = require('@rollup/plugin-json');
const peerDepsExternal = require('rollup-plugin-peer-deps-external');
const replace = require('@rollup/plugin-replace');
const url = require('@rollup/plugin-url');
const copy = require('rollup-plugin-copy');
const image = require('@rollup/plugin-image');
const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  input: 'src/index.js',
  output: [
    {
      file: 'dist/react-sdk.cjs.js',
      format: 'cjs',
      sourcemap: true,
      // CommonJS consumers (Jest, Node) get each package's default export, whether it ships CJS or ESM-in-CJS.
      interop: 'auto',
    },
    {
      file: 'dist/react-sdk.esm.js',
      format: 'esm',
      sourcemap: true,
    },
  ],
  // Externals = everything the host runtime already provides (the App Engine
  // RUNTIME_EXTERNALS contract, which every consuming webapp also installs).
  // Bundling our own copies of these — MUI and the Loom SDKs especially —
  // duplicated them inside the host's vendor chunk, pushing it past
  // Cloudflare Pages' 25 MiB per-file cap. Externalizing lets the host provide
  // a single shared copy.
  external: (id) =>
    id === 'react' ||
    id === 'react-dom' ||
    id === 'react/jsx-runtime' ||
    id === 'react-router-dom' ||
    id === 'scheduler' ||
    id.startsWith('@veripass/react-sdk') ||
    id.startsWith('@link-loom/react-sdk') ||
    id.startsWith('@link-loom/cloud-sdk') ||
    id === '@mui/material' ||
    id.startsWith('@mui/material/') ||
    id === '@mui/icons-material' ||
    id.startsWith('@mui/icons-material/') ||
    id === '@mui/x-date-pickers' ||
    id.startsWith('@mui/x-date-pickers/') ||
    id === '@emotion/react' ||
    id === '@emotion/styled' ||
    id === 'styled-components' ||
    id === '@xyflow/react' ||
    id === '@monaco-editor/react' ||
    id === 'recharts' ||
    id === 'axios' ||
    id === 'luxon' ||
    id.startsWith('luxon/') ||
    id === 'dayjs' ||
    id.startsWith('dayjs/'),
  onwarn: function (warning, warn) {
    if (warning.message && warning.message.includes('use client')) {
      return;
    }
    if (warning.code === 'CIRCULAR_DEPENDENCY' || warning.code === 'UNUSED_EXTERNAL_IMPORT') {
      return;
    }
    warn(warning);
  },
  plugins: [
    peerDepsExternal(),
    alias({
      entries: [
        { find: '@components', replacement: path.resolve(__dirname, 'src/components') },
        { find: '@hooks', replacement: path.resolve(__dirname, 'src/hooks') },
        { find: '@services', replacement: path.resolve(__dirname, 'src/services') },
        { find: '@styles', replacement: path.resolve(__dirname, 'src/styles') },
        { find: '@constants', replacement: path.resolve(__dirname, 'src/constants') },
        { find: '@assets', replacement: path.resolve(__dirname, 'src/assets') },
        { find: '@', replacement: path.resolve(__dirname, 'src') },
      ],
    }),
    resolve({
      browser: true,
      preferBuiltins: false,
      extensions: ['.mjs', '.js', '.jsx', '.json', '.woff', '.woff2', '.eot', '.ttf', '.svg'],
    }),
    commonjs(),
    babel({
      babelHelpers: 'bundled',
      exclude: 'node_modules/**',
      extensions: ['.js', '.jsx'],
    }),
    postcss({
      extract: false,
      inject: true,
      modules: false,
      minimize: true,
      sourceMap: true,
      use: ['sass'],
    }),
    url({
      include: ['**/*.woff', '**/*.woff2', '**/*.eot', '**/*.ttf'],
      limit: 0,
      emitFiles: true,
      fileName: 'fonts/[name][extname]',
    }),
    image(),
    json(),
    replace({
      preventAssignment: true,
    }),
    copy({
      targets: [
        { src: 'src/fonts/*', dest: 'dist/fonts' },
        { src: 'src/assets/*', dest: 'dist/assets' },
      ],
    }),
  ],
};
