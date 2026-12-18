# framework-samples-tests

Playwright E2E tests for the PivotTableDev sample apps: [Angular](https://github.com/PivotTableDev/angular-sample), [React ES6 and Next.js](https://github.com/PivotTableDev/react-sample), and [Vue](https://github.com/PivotTableDev/vue-sample). Each sample's GitHub Actions workflow runs them against the built sample.

## Requirements

- Node.js
- The sample app running at `http://localhost:3000` (or set `BASE_URL`)

## Setup

```bash
npm install
npx playwright install
```

## Running tests

```bash
npm test
```

## Updating snapshots

```bash
npm run test:update-snapshots
```

## To run against a different URL:

```bash
BASE_URL=http://localhost:4000 npm test
```
For Win
```bash
$env:BASE_URL="http://localhost:5173"; npm test
```

## Test structure

```
tests/
├── testWithDataSource.ts       # Base fixture — navigates to / before each test
├── fixtures/
│   ├── testTable.ts            # PivotTableDev grid fixture (flatTable, pivotTable)
│   └── testToolbar.ts          # PivotTableDev toolbar fixture
├── homepage.spec.ts            # Page content, pivot table, flat table
└── navbar.spec.ts              # Top navigation bar
```

The `testTable` fixture exposes two scoped grid components (`flatTable`, `pivotTable`) and helpers `switchToFlatTable` / `switchToPivotTable` for toggling the active view via the toolbar.
