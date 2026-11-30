# Splitting a screen between desktop and mobile

Desktop and mobile differ not only in width but also in the means of input and in how much can be shown at once. When the flow of interaction differs, the View and the ViewModel are split into a desktop one and a mobile one. Fetching, updating, filtering and the like are extracted into Hooks and Logic and used from both ViewModels.

The list screen is split like this:

| | Desktop | Mobile |
| --- | --- | --- |
| List | All eight fields are laid out in a table | Only the name, key and status are listed; selecting a key moves to its detail |
| Revoke | Revoked from a button in the row, without leaving the list | Revoked from the detail |

The difference shows in the ViewModel types. The desktop one has `rows` and `onRevoke(id)` when `content` is `ready`. The mobile one has `list` and `detail` in `screen`; `list` has `onOpen(id)`, and `detail` has `onBack` and `onRevoke`.

```text
ApiKeyListDesktopView         ApiKeyListMobileView
         │                             │
ApiKeyListDesktopViewModel    ApiKeyListMobileViewModel
         │                             │
useApiKeyListDesktop          useApiKeyListMobile
         └──────────────┬──────────────┘
  useApiKeyItems, useRevokeApiKey, useApiKeyFilter
  apiKeyList.logic.ts
                        │
                  API client
```

- Whether to split is decided by whether the reasons for change are the same, not by whether the implementations look alike. The create screen has the same fields and the same order of interaction on desktop and mobile, so it has one View and one ViewModel. The difference in width is handled with wrapping and spacing.
- `desktop/` and `mobile/` do not import each other. What they share goes into `shared/`. Adding an action to one ViewModel leaves the files of the other untouched.
- The status chip, the filter form and the revoke confirmation dialog look and behave the same on desktop and mobile. They live in `shared/ApiKeyListParts.tsx` as UI parts used by both Views. `*Parts.tsx` follows the same dependency rules as Views.
- The Page picks the layout with `useViewportLayout`. It does not detect the device type: a viewport at least as wide as the design system's `desktop` breakpoint (48em) gets the desktop layout, and a narrower one gets the mobile layout.
- When the layout switches, the previous View and Hook are discarded. State that must survive the switch lives above it: the Page holds the filter with `useApiKeyFilter`, and the key being shown on mobile is in `?key=` in the URL. The state of the revoke confirmation dialog is not kept, so changing the width while it is open closes it.
