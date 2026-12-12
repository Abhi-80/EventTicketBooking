# Design notes — Seatwise UI

Reference: a dark-green sidebar admin dashboard with a pale content area and
white rounded cards (supplied by the author). These notes record the choices
made inside that direction so the UI reads as one deliberate system.

## Subject and job

Booking seats for live events (concerts, conferences, sports, theatre) in
India. Two people use it: someone who wants to find an event and book in two
clicks, and an admin keeping the catalogue and seat counts right. The UI's
job is to make "are there seats, and can I still book?" obvious at a glance.

## Tokens

| Token | Value | Role |
|---|---|---|
| forest | `#0F3D33` | sidebar, primary button |
| pine | `#1C5A4B` | hover, links, active accents |
| mint | `#E8F4EC` | active nav pill, success tint |
| paper | `#F6F8F4` | content background |
| ink | `#17211D` | text (green-black, not pure black) |
| moss | `#5F6F68` | muted text, captions |
| ember | `#B4472C` | sold out, errors — the only warm colour |
| line | `#E3E8E4` | card borders, dividers |

Type: **Manrope** only (500 body, 600 UI, 800 headlines, tight tracking on
headlines), `tabular-nums` on every number. Fallback `system-ui`.

## Layout

```
┌──────────┬──────────────────────────────────────────────┐
│ Seatwise │  Page title                     [Primary act] │
│          │  one-line subtitle in moss                    │
│ Events   │ ┌──────────────────────────────────────────┐  │
│ My book. │ │ search ▢  category ▾  venue ▢  dates  ₹ │  │
│ Admin    │ └──────────────────────────────────────────┘  │
│          │ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│          │ │▌concert │ │▌theatre │ │▌sports  │  ticket   │
│          │ │ Name    │ │ Name    │ │ Name    │  stubs    │
│          │ │ venue   │ │ venue   │ │ venue   │           │
│          │ │ date    │ │ date    │ │ date    │           │
│          │ │ ▂▂▂▂▂▂  │ │ ▂▂▂▂▂▂  │ │ ▂▂▂▂▂▂  │ seats bar │
│ ──────── │ │- - - - -│ │- - - - -│ │- - - - -│ tear line │
│ user ▾   │ │₹1,499 ▣ │ │₹650  ▣  │ │Sold out │           │
│ Sign out │ └─────────┘ └─────────┘ └─────────┘           │
└──────────┴──────────────────────────────────────────────┘
```

Left-aligned throughout; content max-width 1200px; sidebar 260px, collapsing
to a top bar under `md`.

## Principles

- One bold element: the event card is a ticket stub (category colour strip
  on the left edge, perforated tear line above the price/book strip). Stat
  cards, tables and forms are flat white with a hairline border, no shadows.
- Status is colour + words, never colour alone: "Sold out", "Started",
  "Confirmed", "Cancelled".
- Copy uses plain verbs that stay the same through a flow: Book seats →
  "Booked", Cancel booking → "Cancelled", Add seats → "Seats added".
- Empty and error states say what to do next.
- Motion only answers an action (dialog open, slide-over), respects
  `prefers-reduced-motion`.

## Reviewed against the generic defaults

- Cream + serif + terracotta: not used; the palette is the reference's green.
- Card kit with identical radii and shadows: only event cards get the ticket
  treatment; everything else is a flat bordered panel; no drop shadows.
- All-caps eyebrows, middle-dot meta strings, arrows on buttons: none.
- Numbered steps: none (nothing here is a sequence).
