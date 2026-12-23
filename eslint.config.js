import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";

// This file consolidates ESLint and Prettier configuration
// Browser and Node environments are enabled by default
export default [
  {
    plugins: {
      prettier: prettierPlugin,
    },
    languageOptions: {
      globals: {
        // Browser globals
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        // Node globals
        process: "readonly",
        // ES2021 globals
        Promise: "readonly",
        Map: "readonly",
        Set: "readonly",
      },
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    ...prettierConfig,
    // Prettier settings inlined from .prettierrc
    rules: {
      "prettier/prettier": [
        "error",
        {
          semi: true,
          singleQuote: false,
          tabWidth: 2,
          trailingComma: "es5",
          printWidth: 100,
          bracketSpacing: true,
        },
      ],
    },
  },
  {
    ignores: ["dist/", ".wrenwork/"],
  },
];
