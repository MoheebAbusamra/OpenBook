# Design direction

Written before any screen, following the unslop skill.

**Product.** People in Egypt borrow thirty minutes of someone's experience. Payment waits until the session happens.

**Character.** Warm, exact, a little bookish.

**World.** A lending library after hours. Spines on a shelf, borrowing slips, date stamps, lamplight on paper.

**Moments.** Two places carry the richness, everything else stays quiet:
1. The shelf on the home page. Each provider is a spine. Hover one and it rises, and an index card shows who they are.
2. The borrowing slip on each buyer booking. Each step gets a red date stamp, and the newest one lands when the page opens.

**Two roles, two looks.** Buyers see paper slips and a lamp amber accent. Providers work in the studio, with a sidebar, a sage accent and a work order view that leads with the question and the money they receive.

## Rules

- Font: Rubik, weights 400 and 500, 600 only for the large status stamp.
- Warm dark neutrals: `#100f0d`, `#161513`, `#1c1a18`, `#262421`. Text `#efe9de`, `#b3ab9f`, `#8f887d`.
- One accent per side: amber `#f2c66d` for buyers, sage `#9fd0b6` in the studio. Paper `#f4eddf`, stamp red `#a2412c`.
- Buttons are solid. No gradients, no glow. On hover they grow to 103% and the label rolls up while its copy rolls in. On press a thin ring spreads from the point of contact, like a stamp.
- The show password toggle is an old bearded sage who looks away from the field while it is hidden and turns to read it when shown.
- Hairlines at 8% opacity. Radii: controls 10, cards 16, panels 20.
- Motion: 160 ms for hover, 420 ms for entrances, easing `cubic-bezier(0.22, 1, 0.36, 1)`. Entrances happen once: books settle onto the shelf, Explore cards rise in turn, the newest stamp lands. Nothing loops. Reduced motion turns it all off.
- Copy: sentence case, no dashes or hyphens, no semicolons, no arrows, no labels in capitals.
- Custom scrollbar: a thin warm thumb that turns amber on hover.

## Credits

- unslop by Damir Sokolovsky, CC BY 4.0, https://github.com/heydamir/unslop
- unslopovich skill notes supplied by the project team
- Icons from Lucide, ISC licence
