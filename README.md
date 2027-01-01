# Task sorter

Get tasks out of your head, then sort them one at a time into four boxes. It is based on the Eisenhower matrix, without assuming you have someone to delegate to.

| | Urgent | Not urgent |
|---|---|---|
| **Important** | **Fire:** do it now | **Plan:** give it a day |
| **Less important** | **Optional:** do it only if you want to | **Routine:** save it for a batch |

Version one is a single-user web app. Tasks stay on the device, and there are no accounts.

## Run it

Needs Node 22 or later.

```sh
npm install
npm run dev        # start the app
npm test           # run the tests
npm run coverage   # tests, and fail if the rules aren't fully covered
npm run build      # type-check and build
```

## Where things are

- `src/core/tasks.ts`: the task rules, with no screen or storage code
- `src/core/history.ts`: undo
- `src/state/app.ts`: what each user action does, its message and its undo
- `src/views/`: one file per window
- `src/boxes.ts`: all the wording for the four boxes
- `src/styles.css`: the look, with the colours at the top
- `docs/prototype.html`: the approved prototype, which is the reference for look and behaviour. Open it in a browser.

## Stages

- [x] 1. Foundation: project setup, task rules and tests
- [x] 2. Screens: home, inbox, sort, board and Routine batch
- [ ] 3. Saving: storage that survives updates, export and import
- [ ] 4. Release: install, offline use, accessibility checks and hosting
