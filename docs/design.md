# Roll & Race game design

## What the first race should feel like

You are P6 at Mugello. The rider ahead is three tenths away. You have 65% tyre wear and most of a lap to run. **Attaquer** gives you a chance to use the slipstream and pass before the finish. A bad throw could cost several positions. **Assurer** protects a valuable championship result. Both choices resolve through the same die as the other riders.

The broadcast tower answers who's leading and who's nearby. The yellow dot locates you on the circuit. The map spreads the pack slightly to keep markers readable. Tap **Grille** to inspect all riders and the four latest events. In portraits and landscapes the bike art, dice, race commentary and choices share the screen. The artwork represents a generic racer, with names confined to the interface.

## Season reference

The [January FIM entry list](https://www.fim-moto.com/fileadmin/user_upload/Documents/2026/FIM_Grand_Prix_World_Championship_-2026_Provisional_entry_list__15_January.pdf?t=1776364139) supplies the regular riders, numbers and teams. The game freezes this 2026 roster and shortens team names. It omits substitutes, injuries and wildcards. A new custom pilot takes an additional independent entry. Attributes are game values, independent of actual sporting records.

The [official calendar](https://www.motogp.com/en/news/2025/07/24/2026-motogp-calendar-revealed/755478) and [Qatar rescheduling announcement](https://www.motogp.com/en/news/2026/02/03/motogp-confirms-new-date-for-the-qatar-grand-prix/1005668) set the 22-round order. The circuit drawings are original schematics. Each circuit rewards one skill. These profiles are design choices.

| Rounds | Tracks in order |
| --- | --- |
| 1–5 | Buriram, Goiânia, Austin, Jerez, Le Mans |
| 6–10 | Barcelone, Mugello, Balaton Park, Brno, Assen |
| 11–15 | Sachsenring, Silverstone, MotorLand, Misano, Spielberg |
| 16–19 | Motegi, Mandalika, Phillip Island, Sepang |
| 20–22 | Lusail, Portimão, Cheste |

[Qualifying rules](https://www.motogp.com/en/news/2025/01/28/grand-prix-racing-explained-how-the-motogp-championship-works-and-key-rules/517279) inspire a simulated practice session, ten direct Q2 places, two promotions from Q1, and a shared grid. The game offers two timed attempts per session entered. Choose a safe first lap to bank a result, then push on the second. Times use a common fictional baseline for all circuits.

[FIM regulations, article 1.28.5](https://www.fim-moto.com/fileadmin/FIM_2026_MotoGP__Moto2___Moto3_World_Championship_Regulations__Updates_20_Nov26.pdf?t=1797375828#page=86) determine the points. In particular P3 in a Grand Prix earns 16. The [Sprint guide](https://www.motogp.com/en/blog-articles/how-does-a-motogp-sprint-race-work/517859) explains why Sprint wins do not count as GP wins.

| Session | Points in finishing order |
| --- | --- |
| Sprint | 12, 9, 7, 6, 5, 4, 3, 2, 1 |
| Grand Prix | 25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 |

A double victory pays 37 points. Retirements score zero. Equal championship scores are sorted by best GP finishes, then most recent results, then rider number as a deterministic fallback. Only the rider championship is simulated.

## How turns work today

- Tap **Lancer le dé** for each qualifying attempt and race sector. One tap rolls an independent d6 for each active rider. A Sprint takes 42 throws and a GP takes 90, with six sectors per lap. The rider keeps moving between throws. Race progress waits for input.
- Choose a pace before any throw. It stays selected until changed. NPCs sample a pace each sector. Weather changes ask whether to stay out or visit the pits. After a retirement, **Voir l’arrivée** simulates the remaining field to the finish.
- The die tumbles for 0.54 seconds. The field then moves along the circuit for 1.35 seconds while the timing tower slides riders into position and updates their gaps. The field slows to a stop before the next throw. The bike animation keeps running while you decide. A pit stop takes 1.1 seconds to show and uses no throw.
- A resolved sector saves before its animation starts. Reloading during the movement restores the new order. Reduced motion skips the presentation delay and keeps each throw manual.
- The table gives base gains in hundredths of a simulated second. Larger values move the rider forward relative to rivals. Everyone moves from the same pre-roll order. Skill, traffic, variation, weather and tyre wear modify the result.

| Pace | 1 | 2 | 3 | 4 | 5 | 6 | Wear per roll |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Assurer | −12 | −5 | 0 | 4 | 7 | 9 | 0.36% |
| Équilibre | −28 | −9 | 0 | 8 | 14 | 22 | 0.91% |
| Attaquer | −58 | −20 | 1 | 14 | 30 | 46 | 1.55% |

A 1 while attacking usually means recovering from a slide. A further 0.5% chance on that result forces retirement. Wear beyond 78% erodes pace. Rolls of 5 or 6 within 0.45 seconds of another bike earn a tow bonus, strongest on circuits such as [Mugello](https://www.motogp.com/en/calendar/2026/event/italy/bf2104f9-f5cc-4a99-a993-cb5d01bccd24). The [aerodynamics guide](https://www.motogp.com/en/news/2026/12/16/motogp-aerodynamics-and-overtaking-slipstream-vs-dirty-air/1271242) explains why following helps on straights but makes corners tricky.

[Flag-to-flag bike swaps](https://www.motogp.com/en/news/2025/01/31/how-do-motogp-riders-switch-bikes-during-a-race/517529) inspire rain and drying decisions. The game also allows voluntary dry stops via **Stands** after the first sector. Confirming a stop costs 0.95 seconds and resets wear with tyres suited to the weather. It leaves the next throw intact. Staying on the wrong tyres costs 0.10 seconds per sector, so the change pays for itself after ten sectors before wear effects. This compression keeps the decision relevant in a short game.

A GP finish earns 1 XP. Spend 2 XP in the garage to improve braking, slipstream or agility up to level four. The head-to-head counts GP finishes. Winning it helps the team's offer at season end. Accepting swaps seats. Declining keeps the current bike. The other rider becomes next year's rival. Contracts currently change the team label and rival story, with no manufacturer performance bonus. Future years are fictional and repeat the calendar. Points reset while skills and history carry over.

## Recommended next experiments

| Priority | Feature | Player decision and feedback |
| --- | --- | --- |
| 1 | Last-lap duel | Show the opponent, gap and required die before choosing an inside pass or a switchback. Animate two generic bikes crossing the line. |
| 2 | Tyre selection | Choose soft, medium or hard before the grid. Show estimated wear at the finish. [Slick and rain tyre reference](https://www.motogp.com/en/news/2026/09/08/why-do-motogp-bikes-use-slick-tyres-the-science-behind-racing-rubber/1089039). |
| 3 | Rider personalities | Give generated rivals consistent habits such as early aggression, patience or preference for rain. Reveal habits after repeated battles. |
| 4 | Track limits | Let the rider choose whether to risk a shortcut. Show dashboard warnings and a visible long-lap route. Distinguish ordinary errors from gaining an advantage using the [stewards' explanation](https://www.motogp.com/en/news/2026/09/14/what-are-motogp-track-limits-rules-penalties-and-enforcement-explained/1090564). |
| 5 | Yellow flags | Temporarily neutralize overtaking in the affected sector. Show a waving pixel flag and a restart countdown. [Race stewards](https://www.motogp.com/en/news/2026/07/13/what-are-the-fim-motogp-race-stewards/1078051). |
| 6 | Circuit identity | Draft at Mugello, time crosswinds at [Phillip Island](https://www.motogp.com/en/calendar/2026/event/australia/66961f05-2454-4455-9d65-f99c49d25b17?tab=overview), and save the brakes for Le Mans. Add unique backgrounds and corner names. |
| 7 | Pit board | Predict rain for the next three sectors with imperfect confidence. Let players gamble on staying out. |
| 8 | Contracts with stakes | Offer a factory seat with a podium target versus a satellite seat with faster development. Let teammate comparisons determine renewals. |
| 9 | 2027 rule change | Turn the [850 cc transition and reduced aero](https://www.motogp.com/en/news/2026/12/05/beeindruckende-premiere-der-neuen-motogp-technikreglements-in-valencia/1269958) into an offseason choice between corner speed and acceleration. |
| 10 | Long careers | Add new fictional rookies, retiring veterans, team and manufacturer cups, number-one plates and title defence. |
| 11 | Race memories | Store highlight replays, last-corner photo finishes, best comebacks and rival scorecards. |
| 12 | Save portability | Export and import versioned files before native Android distribution. Validate each file and preview the target slot before replacing a career. |

First playtest goals are to spot any dominant pace, measure the wait between decisions, check accidental taps on small phones and ask whether a player can explain a lost position. Verify storage, audio unlock, updates and rotation on real iPhone Safari and Android Chrome before wider testing.
