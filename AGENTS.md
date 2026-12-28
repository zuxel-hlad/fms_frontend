# AGENTS.md

This file is maintained in English.

## Communication

Reply in the language the user wrote in.

## Project

FMS (Food Management System) is the admin panel of the HotBox pizzeria and a future CRM. Only administrators sign in; the customer site is a separate product.

| Page       | What an administrator does                                                              |
| ---------- | --------------------------------------------------------------------------------------- |
| `/orders`  | Finds, creates and edits orders, changes their status, confirms payments                |
| `/pizzas`  | Finds, creates, edits and deletes pizzas                                                |
| `/extras`  | Creates, edits and deletes extra ingredients                                            |
| `/clients` | Finds, creates and edits clients; bonuses are only editable after the client is created |
| `/admins`  | Finds, creates, edits and deletes administrators                                        |
| `/profile` | Edits their own data and changes the password                                           |

The data comes from the HotBox backend, a separate repository. Its API is described at `/docs` of the backend address, as JSON at `/docs-json`. Check a request there before writing it: the backend rejects unknown fields.

Update this section when a page or an action is added.

## Stack

Keep this section up to date as the stack changes.

- React 19, TypeScript, Vite
- Architecture: Feature-Sliced Design (see Architecture)
- UI: Tailwind CSS 4, shadcn/ui on Base UI (components live in `src/shared/ui`)
- Routing: React Router 8 (import from `react-router`, not `react-router-dom`)
- Server data: TanStack Query, axios
- Auth tokens: cookies via universal-cookie; the API address is `VITE_API_URL` (copy `.env.example` to `.env.local`)
- Client state: Zustand
- Forms: React Hook Form, validation with Zod (`@hookform/resolvers`)
- i18n: use-intl (the core of next-intl, same API); locales `uk-UA` (default) and `en-US`, stored in localStorage
- Tests: Vitest with React Testing Library (jsdom)
- Code quality: ESLint, Prettier, Steiger (FSD rules), pre-commit via Husky and lint-staged
- CI: GitHub Actions (`.github/workflows/ci.yml`) runs format check, lint, tests and build on pull requests and pushes to `main` and `dev`

## Architecture

The project follows [Feature-Sliced Design](https://feature-sliced.design/) 2.1. Structure: layer → slice → segment.

### Layers

From top to bottom. A module may import only from layers strictly below its own.

| Layer      | What goes there                                                     |
| ---------- | ------------------------------------------------------------------- |
| `app`      | Entry point, router, providers, global styles                       |
| `pages`    | Full pages with their own UI, requests and state                    |
| `widgets`  | Large self-contained UI blocks reused across pages; use sparingly   |
| `features` | User actions reused across pages (`add-to-cart`, `login`)           |
| `entities` | Business entities reused across pages (`user`, `product`)           |
| `shared`   | Reusable code without business logic: UI kit, API client, utilities |

- Start in `pages`. Move code to a lower layer only when a second place needs it.
- Do not create empty layers or slices in advance.
- Exception to "start in `pages`": a form block such as authorization is split from the first use. `entities/<name>` holds only logic (schemas, types, hooks in `hooks`, API) and the block's translations; `features/<name>/ui` holds only markup; the page composes them. The profile is split the same way: `entities/user` and `features/user`, composed by `pages/profile`. Markup that only one page uses stays in that page's `ui`, with its logic in `entities`: `entities/extra-ingredient` and `pages/extras/ui`. Move it to `features` when a second place needs it.

### Segments

Slices in `pages`, `widgets`, `features` and `entities` are divided into segments. `app` and `shared` have no slices, only segments.

- `ui`: components
- `hooks`: the slice's hooks, one file per hook
- `model`: Zustand stores, types, schemas, business logic. All form schemas of a slice live in one `model/schema.ts`; types, including those inferred from the schemas, live in `model/types.ts`, not next to the schemas
- `api`: requests and response types
- `lib`: helpers used inside the slice
- `config`: constants and settings
- `i18n`: translations of the slice, one file per locale

Do not name segments by what the code is: no `components`, `constants`, `types` or `utils` folders, in `shared` too. Steiger enforces this. `hooks` is our deliberate exception to FSD: it is allowed in every slice, and `steiger.config.js` permits it.

### Imports

- Every slice has an `index.ts` with its public API. Import a slice only through it: `@/pages/orders`, never `@/pages/orders/ui/orders-page`.
- Never import with `../`: use the `@/` alias, inside a slice too. `./` is only for a file in the same folder or below it. ESLint enforces this.
- Slices on the same layer must not import each other. Compose them on a layer above. Entities that reference each other may use `@x`.
- `shared/ui` and `shared/lib` have no `index.ts`; import the file directly: `@/shared/ui/button`. Other `shared` segments are imported through `index.ts`: `@/shared/kit`.

### Where to put things

- New page: `src/pages/<name>/ui/<name>-page.tsx`, export it from `index.ts`, add the route to `src/app/router/index.ts`. An admin page goes to `src/app/router/admin-routes.ts` instead: its `handle` holds the title key and the icon, the title itself lives in `src/app/router/i18n`, and both the header and the sidebar are built from that list. An admin page without a sidebar item (`/profile`) goes next to `...adminRoutes` in `src/app/router/index.ts`, with a `handle` that holds only the title key. If such a page crashes, `ErrorContent` replaces only the page, and the sidebar stays.
- shadcn/ui component: `npx shadcn@latest add <name>`, it lands in `src/shared/ui`.
- Our own reusable component: its own folder `src/shared/kit/<name>/` with `<name>.tsx`, `index.ts`, its subcomponents and, when needed, `types.ts`. Export it from `src/shared/kit/index.ts`. It is built on top of `src/shared/ui`, with `size` and `variant` props where it needs them. An element that appears in the design more than once and is not specific to one place goes here; create it when the first screen needs it. Its texts: `src/shared/kit/i18n`.
- Page layout (sidebar, header, `Outlet`): `src/app/layouts`, used as a parent route in `src/app/router/index.ts`. Pages do not render `Header`.
- Route guards live in `src/app/auth/guards.ts`. Protected pages are children of the `/` route (`requireAdmin`); login, registration, password reset and the expired session page are children of the `AuthLayout` route (`redirectAuthorized`). A protected page without the sidebar (`/profile/password`) is a child of a second `AuthLayout` route with `requireAdmin`. `requireAdmin` runs outside React and cannot call hooks, so it loads the account into the query cache through `authUserQuery`; components read it from there with `useAuthUser`. Signed in means that the refresh token cookie exists. Logging out goes through `useLogout`: it removes the tokens and opens the login page, or `/reset` when the current password is forgotten. Tokens that disappear any other way mean the session has ended: `TokenProvider` opens `/session-expired`.
- Page transitions: every route is a child of `TransitionLayout` in `src/app/router/index.ts`, which animates it with React's `<ViewTransition>`. Do not use React Router's deprecated `viewTransition` prop or option.
- Theme tokens (colors, radii, shadows): `src/app/styles/index.css`, light values in `:root`, dark values in `.dark`. The design's `accent` is `primary` in code; `accent` in code is the design's `accent-soft`.
- Choosing from a list, all from `@/shared/kit`: `SelectField` for a filter with a few options, `ChoiceGroup` for radio buttons or checkboxes in a form, `ComboboxField` for a long list with a search. With `onSearch` the combobox leaves the search to the server: delay it with `useDelayedValue`. Text, number and date filters use `FilterField` with its `kind`.
- What a paged list shows (loading, error, nothing found, empty, missing page) is decided by `getListState` from `@/shared/lib/list-state`. Do not repeat its conditions in a section.
- Dialogs: `Modal` (a form or other content, a bottom sheet on mobile) and `ConfirmDialog` (deletion or another action with consequences, with its own `Icon`) from `@/shared/kit`. Both stay open while a request is pending; a form dialog learns about it from `useSaving` (`@/shared/lib/use-saving`) with the mutation key of its form hook. Keep them above the list, not inside a row that may disappear.
- Result of an action on a page inside the admin panel: `showSuccessToast` and `showErrorToast` from `@/shared/kit`; `Toaster` is mounted once in `src/app/main.tsx`. An error of one field goes under that field, not into a toast. Authorization forms show their errors in the form.
- Choice of light or dark theme: the storage key and rules are written twice, in the inline script of `index.html` (before the first paint) and in `src/shared/theme/theme-store.ts`. Change both together.
- Requests: `apiRequest` from `@/shared/api` sends no token (login, token renewal); `interceptedApiRequest` is for every method that needs authorization. After a 401 it renews the access token and repeats the request once; a second 401 ends the session. Axios client: `src/shared/api`. A request used by one slice: that slice's `api`. A request used by several slices: `src/shared/api`. Do not print request errors: they carry the password and the tokens.
- New text: add the key to both `uk-UA.ts` and `en-US.ts` in the slice's `i18n`. For a new slice, export its translations from `index.ts` and register them in `src/app/i18n/messages.ts`.
- Translations live in the module they belong to: everything about authorization (show or forgot password, reset and so on) goes to `entities/auth/i18n`, even when only one component uses it, and such a component lives in `features/auth`. `shared/kit/i18n` holds only generic texts: in `kit`, such as open, close or confirm; in `noun`, common nouns such as field names (email, first name, phone); in `form`, common validation messages (placeholders stay in the module of the form); in `common`, messages that are not tied to forms (unknown error).
- Test: `tests/<slice>/<layer>/<same folders as in the slice>/<file>.test.ts(x)`, never inside `src`. `src/entities/user/model/user-store.ts` is tested in `tests/user/entities/model/user-store.test.ts`, `src/features/user/ui/login-form.tsx` in `tests/user/features/ui/login-form.test.tsx`. `shared` and `app` have no slices, so the path repeats `src`: `tests/shared/i18n/locale-store.test.ts`.
- Every component has its own test, reusable or not, including subcomponents.
- Test tokens and signing in live in `tests/session.ts`, imported as `@tests/session`. Do not repeat them in a test.
- Tests import through `@/`. A test may import an internal file of a slice directly when `index.ts` does not export it.
- Run tests with `npm test`, or `npm test -- --run` for a single pass.
- File and folder names: kebab-case.

`npm run lint` checks the layer, slice and import rules with Steiger. Fix the structure instead of disabling a rule.

## Code Style

These rules apply to code we write ourselves, not to generated shadcn/ui components.

- Follow DRY, KISS and SOLID. SRP (single responsibility) applies to functions too: a function does one thing. A function that coordinates several steps only calls other functions and holds no details of those steps. `And` in a name is a sign that the function should be split.
- Comments in code are forbidden: any kind, in any file, under any conditions, including configs, tests, styles and HTML. Make the code clear through naming and structure instead.
- Every function declares its return type explicitly. Exception: inline callbacks whose type TypeScript infers from context, such as `onClick={() => handleSelect(id)}`.
- Components are function declarations: `export function ComponentName` or `export default function ComponentName`.
- Hooks are named `useSomething`.
- Hooks that accept generics are always called with explicit type arguments: `useState<number>(0)`, `useRef<HTMLDivElement>(null)`.
- A component that needs texts from several namespaces calls `useTranslations()` once, with no namespace and no type argument, and writes full keys: `t('auth.logout')`.
- Functions inside components and hooks are arrow functions.
- An effect only calls a function. Its logic is a named arrow function declared above, outside the component when it needs no props or state.
- A hook returns an object of bare names only, such as `return { user, isUserLoading };`. Values and functions are declared above the `return`, never assigned or computed inside it.
- Every other function (helpers, API requests, store and guard logic) is an arrow function in a `const`, not a `function` declaration.
- A query or mutation is written directly inside its hook (`useLogin`), without separate `queryOptions` objects. The only exception is a query that is also needed outside React, such as in a route guard: its `queryOptions` object is exported from the hook's file, and both the hook and the other place use it (`authUserQuery` in `use-auth-user.ts`). A query key is an exported constant declared above the hook, the hook returns that constant itself (a string, not an array) for invalidation, and every other place imports the constant.
- An API request builds `const config: AxiosRequestConfig = { method, url, data }` and then returns `apiRequest<T>(config)` or `interceptedApiRequest<T>(config)`. Do not pass the object inline.
- A fixed set of domain values, such as a role, is an `enum`, used as `Role.ADMIN`, not a string union.
- An arrow function that is a single expression has no braces and no `return`.
- An `if` whose body is only a `return` is written on one line without braces: `if (condition) return value;`. An `if` with any other body, such as a call, an assignment or a `throw`, keeps its braces.
- Constants of shared code, such as cookie names, API settings and the default locale, live in `src/shared/config`, not next to the code that uses them. A lookup table used by one component stays with it.
- Describe objects with `interface`. Use `type` for unions and for what an interface cannot express.
- Split a component with a lot of markup into subcomponents in the same `ui` folder. Do not export them from the slice's `index.ts`.

```tsx
export function UserCard({ user }: UserCardProps): JSX.Element {
  const [count, setCount] = useState<number>(0);

  const handleSelect = (id: string): void => {
    setCount((prev) => prev + 1);
  };

  return (
    <Button onClick={() => handleSelect(user.id)}>
      {user.name}: {count}
    </Button>
  );
}
```

## Git

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(module): description`.

- `feat(module)`: new functionality. Only the branch name uses the full word: `feature/pizza-card`.
- `fix(module)`: bug fix
- `refactor(module)`: code change that does not alter behavior
- `chore`: everything else, such as dependencies, configs, docs and tests; no module needed

`module` is the slice name (`home`, `pizza`), or `app` / `shared` for code outside slices. The description is in English, starts with a lowercase verb (`add`, not `added`) and has no period at the end.

Examples: `feat(pizza): add pizza card`, `fix(home): show translated button`, `chore: update deps`.

Commits never include co-authorship: no `Co-Authored-By` or other agent signatures.
