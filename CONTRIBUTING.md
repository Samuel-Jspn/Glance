# Contributing

## Workflow

Use the following workflow for changes:

1. Create or reuse a clear issue.
2. Create a branch from an up-to-date `main`.
3. Implement the change with focused commits.
4. Run the available validation commands.
5. Open a pull request targeting `main`.
6. Link the pull request to its issue.
7. Leave the merge to Sam unless explicitly authorized otherwise.

## Branches

Use the format:

```text
<type>/<camelCaseDescription>
```

Common prefixes:

- `feat/` for features
- `fix/` for bug fixes
- `docs/` for documentation
- `refactor/` for code restructuring without a behavior change
- `test/` for tests
- `chore/` for maintenance and tooling

Examples:

```text
feat/liveSearch
fix/mobileNavigation
docs/apiSetup
refactor/dataLayer
test/filterRules
chore/dependencyUpdate
```

Do not add an issue number to the branch name.

## Commits and pull requests

Commit and pull request titles use:

```text
type(scope): short English description
```

Examples:

```text
feat(search): add color filters
fix(nav): preserve the active route on mobile
docs(readme): document local setup
```

Keep commits focused and atomic when practical.

Every pull request targets `main` and should use `.github/pull_request_template.md`.

Link the related issue with:

```text
Closes #N
```

The pull request description may be written in French. It should explain the reason for the change, what changed and how it was validated.

## Validation

Run the validation commands available in the project before opening or updating a pull request.

Depending on the stack, this can include formatting, linting, type checking, tests and a production build.

Document what was actually verified. A successful build does not replace visual, integration or remote-service checks when they are relevant.

## Issues

Create a clear issue before starting meaningful work. Reuse an existing issue when finishing or correcting the same feature instead of creating duplicates.

Use the provided issue templates when possible:

- Feature
- Bug
- Task / Maintenance

## Merge policy

Sam reviews and merges pull requests unless explicit authorization is given otherwise.

After a merge, verify that the expected change is present on `main`. If a pull request is closed without merge, keep the issue updated with what remains to be done.
