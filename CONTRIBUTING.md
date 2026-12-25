# Contributing to Toolio

Thank you for helping improve **Toolio**. Whether you are fixing a layout bug, refining a Khmer translation, or adding a new utility, this guide keeps contributions clean and consistent.

## Development Setup

1. Fork the repository and create a new branch from `main`.
2. Install dependencies:
   ```bash
   bun install
   # or: npm install
   ```
3. Copy `.env.example` to `.env.local` if you need optional environment variables.
4. Run the local dev server:
   ```bash
   npm run dev
   ```

## Adding a New Tool

1. **Register the tool**:
   - Core productivity/utility tools go in `lib/tools-registry.ts`.
   - Audio, video, image, and media downloader tools go in `lib/media-tools-registry.ts`.
2. **Build the component**:
   - Place the tool component inside the matching category folder under `components/tools/`.
   - Keep pure calculation or parsing logic in `lib/utils/` so it can be unit tested.
3. **Wire lazy loading**:
   - Register the dynamic import in `components/tools/ToolLoader.tsx`.
4. **Localize in English and Khmer**:
   - Add matching strings in both `lib/translations/en.ts` and `lib/translations/km.ts`.
5. **Add unit tests** (when adding pure helpers):
   - Follow the pattern in `lib/utils/media-math.test.ts` and `lib/utils/text-math.test.ts`.

## Pull Request Checklist

Before opening a PR, please verify:

- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] `npm run lint` passes with zero new warnings or errors.
- [ ] Unit tests pass (`npx tsx --test lib/utils/media-math.test.ts lib/utils/text-math.test.ts`).
- [ ] UI changes work cleanly across mobile (`360px`), tablet (`768px`), and desktop viewports with no horizontal overflow.
- [ ] Both English and Khmer (`EN` / `KM`) translations are updated.
- [ ] `npm run build` succeeds.
- [ ] No API keys, secrets, or personal credentials are committed.

## Reporting Issues & Ideas

Use the issue templates under `.github/ISSUE_TEMPLATE/` for bug reports and feature requests, or message us on [Facebook](https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr).
