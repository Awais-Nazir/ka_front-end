import next from '@next/eslint-plugin-next'
import parser from '@typescript-eslint/parser'

export default [
  { ignores: ['.next/**', 'design-review/**', 'next-env.d.ts'] },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { '@next/next': next },
    rules: { ...next.configs.recommended.rules, ...next.configs['core-web-vitals'].rules },
  },
]
