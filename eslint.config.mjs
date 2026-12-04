import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default defineConfig([
  ...next,
  ...ts,
  {
    settings: { next: { rootDir: "public/" } },
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
    },
  },
  {files:["src/**/*.cjs"],rules:{"@typescript-eslint/no-require-imports":"off"}},
  {files:["src/**/*.js"],rules:{"@typescript-eslint/no-unused-vars":["error",{argsIgnorePattern:"^_"}]}},
  globalIgnores([
    "public/out/**",
    "public/.next/**",
    "src/node_modules/**",
    "public/.next-*/**",
    ".local/**",
    "design-reference/**",
  ]),
]);
