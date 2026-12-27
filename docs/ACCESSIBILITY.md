# Accessibility

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: 685c1bb, 2026-12-25

Question answered: what has been checked, against which standard?

Target: WCAG 2.2 AA (blueprint N6). No compliance claim is made.

| Checked | How |
| --- | --- |
| axe WCAG 2.1 A/AA rules, light and dark | `tests/e2e/ui-audit.spec.ts`, `dialogs-a11y.spec.ts` |
| Token contrast | `npm run test:contrast` |
| Pointer targets of 24 px on the listed pages | `tests/flows/target-size.spec.ts` |
| Reflow at 320 px, visible focus | `tests/flows/reflow-focus.spec.ts`, `tests/e2e/focus.spec.ts` |
| Keyboard create, request, approve | `tests/flows/keyboard.spec.ts` |

Not checked: screen readers and other assistive technology, real devices, users with disabilities.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created from SECURITY, RUNBOOK, blueprint, TRACKER and code (READ) |
