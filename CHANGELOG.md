# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.2.0] - 2026-12-01

### Added

- `setCookie` supports `maxAge` and `partitioned` (CHIPS) options

### Changed

- `unescapeHTML` is now runtime-agnostic and decodes `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&nbsp;`, and numeric/hex character references without requiring a DOM
- `dateAsIso` throws `RangeError` on `Invalid Date` and zero-pads years to 4 digits
- `getElementOffset` uses `window.scrollY` / `window.scrollX` instead of deprecated `pageYOffset` / `pageXOffset`
- `isTouchSupported` uses `navigator.maxTouchPoints > 0` instead of deprecated `DocumentTouch`
- `detectOS` checks `navigator.userAgentData?.platform` when available and detects iPadOS 13+ via `navigator.maxTouchPoints`

### Fixed

- `randomCryptoString` uses rejection sampling to eliminate modulo bias and guards empty charsets and non-positive lengths
- `runAsync` awaits returned promises, handles `DataCloneError` rejections, and revokes Blob URLs on completion or error
- `downloadFile` defers `URL.revokeObjectURL` for Safari/WebKit compatibility
- `isEqual` rejects cross-type `Date`/`RegExp` vs object comparisons and treats `Invalid Date` consistently via `Object.is`
- `pick` uses `Object.hasOwn` to avoid copying inherited prototype properties
- `addAsyncEventListener`, `addClickOutsideListener`, `addEventListener`, and `createElement` guard non-Element/Node targets, skip prototype-chain keys, and safely ignore `undefined`/`null` entries
- `getCookie` falls back to the raw value on malformed percent-encoding instead of throwing `URIError`
- `setCookie` rejects `;` and CRLF injection in `path`/`domain` and non-finite `maxAge` values
- `runAnimation` forwards the `DOMHighResTimeStamp` argument, resets the frame ID on stop, and avoids duplicate scheduling on re-entrant restarts
- `isSameDay` returns `false` for `Invalid Date` inputs
- Dual-package CJS type resolution now emits `.d.cts` declarations and nests `"types"` under `"import"` and `"require"` export conditions

## [1.1.2] - 2026-09-22

### Added

- Domain subpath exports for `browser`, `dateTime`, `dom`, `general`, `schedule`, `storage`, and `string` (`import` and `require`)

## [1.1.1] - 2026-09-22

### Fixed

- `createElement` accepts an explicit element type for a string tag

## [1.1.0] - 2026-09-15

Hardening release. Several helpers now match their documented contracts more strictly. `isTabFocused` / `tabFocusListener` remain as deprecated aliases.

### Added

- `isPageVisible` and `pageVisibilityListener` (Page Visibility API)
- Packed-package smoke (`pnpm test:pack`) for ESM, CJS, and types
- Cleanup return values on `tabFocusListener` / `pageVisibilityListener`, `addClickOutsideListener`, and `addAsyncEventListener`

### Changed

- `escapeHTML` encodes `& < > " '` (`&` first); not a sanitizer
- `createElement` infers the element type from the tag name; ARIA keys no longer include `disables`
- `debounce` / `throttle` accept ordinary typed callbacks
- Dual package: CJS emit is `commonjs` with no `tslib` helper import
- Releases can only be dispatched from `master`; npm publish happens before the git push
- README and TypeDoc aligned to the real signatures

### Fixed

- `getCookie` matches the cookie name exactly (not as a regex)
- `getQueryParams` uses `URL` / `URLSearchParams` and ignores `?` inside the hash
- `setLocalStorage` / `setSessionStorage` return `false` for non-JSON-serializable values
- `groupBy` is safe for keys like `__proto__`
- `isEmpty` handles null-prototype objects
- `slugify` custom separators are escaped
- `isPushNotificationSupported` requires Notification, Service Worker, and PushManager
- Pseudo-fullscreen fallback state is stored in a `WeakMap`, not `data-*` attributes
- Clipboard fallback always removes the temporary textarea
- CI runs on `master` and `dev`

### Deprecated

- `isTabFocused` → `isPageVisible`
- `tabFocusListener` → `pageVisibilityListener`

### Migration

- Prefer the visibility names; old names still work
- Expect quotes in `escapeHTML` output as `&quot;` / `&#39;`
- Cookie lookups are exact names only
- Storage writes of `undefined` / functions / cycles no longer succeed
- TypeScript: `createElement` generic is the tag name; `debounce`/`throttle` callbacks are invariant

## [1.0.0] - 2026-09-02

### Added

#### 🌐 Browser

- `detectOS` - Detect client operating system (`ios`, `android`, `macos`, `windows`, `linux`, `unknown`).
- `downloadFile` - Trigger file download from string content or `Blob`.
- `getQueryParams` - Parse URL query parameters into an object.
- `networkStatusListener` - Subscribe to browser online/offline network events.
- `getCookie`, `setCookie`, `deleteCookie` - Cookie management with security and expiration options.
- `isTouchSupported`, `isPushNotificationSupported`, `isScrollBehaviorSupported`, `isShareSupported`, `isTabFocused` - Feature detection helpers.
- `preferColorScheme`, `preferDarkColorScheme`, `preferLightColorScheme` - Media color scheme preference detection.
- `scrollToElement`, `scrollToPosition` - Smooth scrolling utilities.
- `tabFocusListener` - Page visibility / tab focus change listener.

#### 💾 Storage

- `getLocalStorage`, `setLocalStorage`, `removeLocalStorage`, `clearLocalStorage` - Type-safe `localStorage` utilities with automatic JSON serialization and optional Unicode-safe Base64 encoding.
- `getSessionStorage`, `setSessionStorage`, `removeSessionStorage`, `clearSessionStorage` - Type-safe `sessionStorage` utilities with JSON serialization and optional Base64 encoding.

#### 🧱 DOM

- `createElement` - Fluent element creation with props, styles, dataset, ARIA attributes, listeners, and nested children.
- `addEventListener`, `addAsyncEventListener` - Multi-target and asynchronous delegated event listeners.
- `addClickOutsideListener` - Dismissal handling when clicking outside target elements.
- `appendBefore`, `appendAfter` - Sibling element insertion helpers.
- `copyToClipboard` - Copy text using the Clipboard API with fallback support.
- `fireEvent` - Dispatch standard or CustomEvent instances.
- `getElementOffset` - Compute element offsets relative to viewport and document.
- `isInViewport` - Viewport intersection check with boundary offset support.
- `toggleFullscreen` - Native fullscreen toggle for elements or document root.
- `toggleFullscreenWithFallback` - Fullscreen toggle with graceful CSS pseudo-fullscreen fallback for iOS Safari and unsupported environments.
- `waitForElement` - MutationObserver-based asynchronous element waiter.

#### 🔤 String

- `camelCase`, `capitalize`, `kebabCase`, `pascalCase`, `snakeCase` - String case transformations.
- `slugify`, `removeDiacritics` - URL slug generation with diacritic normalization.
- `encodeBase64`, `decodeBase64` - UTF-8 and Unicode-safe Base64 encoding and decoding.
- `formatBytes` - Human-readable byte sizing formatter (e.g. `'1.5 MB'`).
- `mask` - Mask sensitive characters in strings (e.g. cards, keys, tokens).
- `truncate` - String truncation with custom suffix support.
- `escapeHTML`, `unescapeHTML` - HTML entity encoding and decoding.
- `byteSize` - UTF-8 byte length calculation.
- `randomString`, `randomCryptoString` - Pseudo-random and cryptographically secure random string generators.

#### ⏱️ Date & Time

- `dateAsIso` - Format Date instance to standard ISO string.
- `isSameDay` - Calendar day comparison supporting Dates, timestamps, and ISO strings.
- `parseDuration` - Convert milliseconds into `{ days, hours, minutes, seconds, milliseconds }`.
- `timeAgo` - Human-readable relative time formatting using native `Intl.RelativeTimeFormat`.

#### ⚙️ General

- `chunk` - Split array into chunks of specified length.
- `clamp` - Constrain number within min/max bounds.
- `groupBy` - Group array items by key extractor callback.
- `isEmpty` - Empty checks for strings, arrays, objects, Maps, and Sets.
- `isEqual` - Deep structural equality comparison for primitives, objects, arrays, Dates, and RegExps.
- `isNil` - Check for `null` or `undefined`.
- `isValidJson` - Safely validate JSON string syntax.
- `pick` - Extract selected keys from an object with full TypeScript type inference.
- `unique` - Array deduplication by value or key selector.

#### ⏳ Schedule

- `debounce` - Debounce function execution with `.cancel()` handle.
- `throttle` - Throttle function execution with `.cancel()` handle.
- `retry` - Retry async operations with exponential backoff.
- `sleep` - Promise-based delay helper.
- `runAnimation` - `requestAnimationFrame` loop helper with cancel handle.
- `runAsync` - Run task in an isolated Web Worker.

#### 🏗️ Architecture & Tooling

- Dual module distribution: ESM (`dist/esm`) and CommonJS (`dist/cjs`).
- Tree-shakeable modular structure (`sideEffects: false`).
- 100% TypeScript with strict typings and zero `any`.
- Comprehensive unit test suite with 100+ tests via Vitest.
- Flat ESLint configuration with strict TypeScript and JSDoc rules.
- TypeDoc documentation generator.
