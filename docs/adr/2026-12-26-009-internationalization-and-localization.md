---
id: ADR-009
title: Internationalization and localization
status: accepted
date: 2026-12-26
supersedes: []
superseded_by: null
tags: [platform, ux]
---

# ADR-009 — Internationalization and localization

## Context

Common Grounds starts with groups in Brazil, but should also work for people who
do not read Portuguese and for roasters who sell in other currencies
([ADR-008](2026-12-26-008-money-in-integer-minor-units.md)).

Text and formats reach the user from several places: the web client, errors from
the API, rejection reasons from the pricing engine
([ADR-007](2026-12-26-007-pricing-rules-as-graphs-applied-in-two-passes.md)) and
emails. Adding languages after the screens exist means finding and rewriting
every text, so the approach is decided before the first screen and before the
frontend framework.

People in one group order may read different languages, so the language belongs
to the reader, not to the group order.

## Decision

The app is available in **Brazilian Portuguese (`pt-BR`) and English (`en`)**
from the first release. Locales are BCP 47 tags, in a list in the code.

### Choosing the locale

The first that applies:

1. the locale saved in the user's account, guests included;
2. the browser's preferred languages, matched by language, so `pt-PT` gets
   `pt-BR`;
3. `en`.

The user can change it at any time in the app. A new account saves the locale in
use when it is created, so emails can use it.

The locale is not part of the URL: a shared link opens in each reader's own
language.

### Who writes the text

**The API and the pricing engine return codes and values, never text for the
user**, such as `no_delivery` with the city. The web client turns them into
messages. The one exception is emails, which the API writes in the locale of the
account.

When the web client has no message for a code, such as after an API update while
the app is still open, it shows a **generic message in the reader's language**
with the code, such as "This group order cannot be priced (`no_delivery`)", and
reports the missing code as an error.

### Messages

- Messages use **ICU MessageFormat**, which handles plurals and values inside a
  sentence. Sentences are never built by joining pieces.
- One file per locale, with stable keys, such as `rejected.no_delivery`, not the
  English text as key. `en` is the source.
- Every locale must have every key, with the same values. CI fails otherwise.
- The web client loads only the locale in use.
- The library is chosen with the frontend framework, which must support all of
  the above, including when pages are rendered on a server
  ([ADR-005](2026-12-23-005-web-client-and-http-api.md)).

### Formats

- Amounts, numbers and dates are formatted with the platform's **`Intl`**, in
  the reader's locale.
- **Currency does not follow the locale**: R$ 85.99 in `en` is R$ 85,99 in
  `pt-BR`, never dollars.
- Moments are stored and sent in UTC and shown in the time zone of the reader's
  device.
- Weights are always metric.

### What is not translated

Text written by users, such as coffee names, menus and roaster labels, is shown
as written. Code, documentation and logs stay in English.

## Alternatives considered

- **One language now, others later.** Less work at first, but every screen,
  error and email would be rewritten later.
- **The API returns translated text.** Simple clients, but every response would
  depend on the reader's language, and the pricing engine, which also runs in
  the browser, would need the messages.
- **A default English text next to each code.** Always says something specific,
  but in the wrong language for some readers, and it is a second copy of the
  message that can drift.
- **Locale in the URL**, such as `/pt-BR/...`. Good for search engines, but
  shared links would carry the sender's language. Can be added for public pages
  if they need to be found in each language.
- **English text as message keys.** Easier to read in code, but fixing the
  English text breaks its translations, and one text may need two translations.
- **`pt-BR` as the last resort.** Most users are Brazilian, but their browsers
  already ask for Portuguese; anyone who reaches the last step reads neither
  language by preference, and English is the likelier second language.
- **Choosing the library now.** The best options depend on the framework, and
  the message format keeps the files portable between libraries.

## Consequences

- A new language needs a message file and an entry in the list, not code.
- Every new text needs two versions before it can be merged.
- The frontend framework and i18n library must meet the needs above, which
  narrows both choices.
- Domain terms, such as "group order" and "card", need one fixed Portuguese
  translation each, or the app will use several.
- Layouts must allow for texts of different lengths.
- Languages written from right to left are not covered; adding one means
  reviewing the layouts.
