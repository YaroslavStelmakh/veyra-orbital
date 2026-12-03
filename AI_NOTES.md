# AI Notes

[Live demo](https://veyra-orbital-nine.vercel.app/)

## How I used AI

I used OpenAI Codex as my main AI tool, as agreed for this assignment. It helped write most of the frontend, backend, and automated tests. I used ChatGPT image generation for the orbital scenes and cabin imagery. I reviewed the generated code closely throughout the project and made or requested revisions before publishing.

## Key prompts

These examples are reconstructed from my original requests. I added some acceptance criteria when writing these notes to make the intent clearer.

1. Build a cinematic launch site for a fictional orbital hotel using Next.js, React, and TypeScript. Tell the story through four phases of flight, make the cabins interactive, and carry the selected cabin into the reservation form. Use a Node.js API and PostgreSQL for reservations, with validation, loading, error, and confirmation states.
2. Reorganize the frontend by feature. Keep each feature’s components, hooks, types, and constants close together. Extract stateful logic where it makes components easier to read. Use a single shared catalogue for cabin and mission data so that the landing page, booking form, and validation stay in sync.
3. Replace the moving satellite with a continuous field of roughly 100 small stars spread across the hero. Make the loop seamless, pause it when the hero is off-screen, and provide a manual pause control. Add scroll reveals on mobile, respect reduced-motion preferences, and animate the reservation confirmation.
4. Aim for at least 90% test coverage on both frontend and backend. Test navigation between booking steps, invalid guest details, and retries after a failed request. Add a PostgreSQL integration test that sends concurrent requests with the same ID and checks that they return the same confirmation number while creating one row.

## What I corrected

The first mobile pass left most sections without visible scroll animation. I spotted this during review and asked for mobile-specific reveals. I also decided to replace the moving satellite with a continuous star field after seeing the first hero animation.

An early patch still referenced `src/components/hero.tsx` after the project moved to a feature-based structure. I caught the mismatch when the patch failed to apply. The final hero implementation lives under `src/features/landing/`.

## What I did by hand

I guided the frontend refactor into a feature-based structure. I asked Codex to extract stateful logic into React hooks where it made components easier to read, and to move duplicated logic into reusable shared modules. I personally reviewed the resulting code and ran the test suite and linter.

I drove the visual revisions, applied and committed the `.gitignore` update, and configured Vercel and Neon. I also submitted a test reservation on the live site and verified that it was saved in PostgreSQL.
