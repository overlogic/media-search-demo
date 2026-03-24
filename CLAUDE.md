# Claude Code Guidelines

## Runtime

Always use `bun` instead of `node`. This applies to running scripts, installing packages, and all other Node.js-related tasks.

- Use `bun` instead of `node`
- Use `bun install` instead of `npm install` or `yarn`
- Use `bun run` instead of `npm run` or `node script.js`
- Use `bun x` instead of `npx`

## Type Checking

Always run `bun run tsc --noEmit` after making code changes and fix any errors before finishing.

## React Compiler

This project uses React 19 with the React Compiler enabled (`reactCompiler: true` in `next.config.ts`). Write compiler-friendly code:

- Do not mutate props or state directly
- Do not suppress `react-hooks/exhaustive-deps` with eslint-disable comments — fix the deps instead
- Prefer reading values inside `useEffect` from their source (e.g. `searchParams.get(...)`) rather than passing derived variables as deps
- Wrap event handlers in `useCallback` when they are passed as props or used in effects
- Avoid no-op memoization (e.g. `useMemo(() => x, [x])`)
