# Chapter 0 — "The First Spark"

*Status: draft, editable. First written with the `learning-adventures-narrative` skill as its first test case; rewritten for the Rift Crew, with Imani Hart and S.P.A.R.K. in the guide role that used to be Jaylen's.*

## Scene 1 — Arrival
*[Hub: Town Square, day. A new student stands at the gates. Buildings visible in every direction (Math, Science, English, History, and the newer Interdisciplinary wing), all bright and busy. A girl in a coral-orange hoodie, with two hair puffs and a brass magnifying glass on a cord, is crouched by a flower bed, looking at something. She looks up.]*

**IMANI:** Oh! Hi. I'm Imani. Sorry, there was a beetle. First day?
*[beat]*
**IMANI:** Thought so. Don't worry, everybody stands in that exact spot on their first day. My friends and I kind of show new people around.

## Scene 2 — Getting your bearings
**IMANI:** Couple quick things, then you can explore. WASD or arrow keys get you moving. Go ahead, try it. I'll wait.
*[player moves]*
**IMANI:** See? You've got it. Walk up to any door and hit SPACE, and you're in. Every building has its own games and its own challenges.
**IMANI:** And that little clipboard up there is your Quest Log. When someone has something for you to do, it shows up there.

## Scene 3 — Meet S.P.A.R.K.
*[A knee-high navy-blue robot rolls up on two chunky wheels and stops beside Imani. Its cyan screen face blinks two white star eyes.]*

**S.P.A.R.K.:** [chirp] Hi. Questions anytime. I'm around.

**IMANI:** That's S.P.A.R.K. Study buddy, question answerer, Professor Moon's oldest robot. *[to S.P.A.R.K.]* Say something useful.

**S.P.A.R.K.:** [chirp] XP for every quest. Coins too. Spend them at the shop. Useful enough?

**IMANI:** Look at that. Useful.

## Scene 4 — The Spark ignition
*[Player is free to walk toward any subject building. The moment they get close enough to one and something in it genuinely catches their interest (first game clicks, first "oh, I want to try that"), a small, warm light flickers awake somewhere near the player's chest. Barely visible. Easy to miss if you're not looking.]*

**IMANI:** *[stopping, lifting her magnifying glass]* Wait. Look. Do you see that?

*[player has no obvious reaction prompt; this is Imani noticing something the player might not even register yet]*

**IMANI:** That's your Spark. Everybody has one somewhere, but it doesn't usually wake up on day one like that. Mine didn't, not for weeks.

**IMANI:** It just means you got curious about something. Really curious. That's the whole secret. Nobody hands you a cape. It just means you're paying attention.

## Scene 5 — The tell
*[Imani's tone shifts: lighter, but with a flicker of something underneath. This should read as small and easy to miss, not alarming.]*

**IMANI:** Can I tell you something? It's probably nothing.
**IMANI:** Lately some stuff around here has been... quiet. Not broken quiet. A kid stops halfway through a question and can't remember what they were asking. A hallway looks grayer for an hour, and then nobody remembers it happened.
**IMANI:** Professor Moon, up in the clock tower, has been keeping a notebook about it for a long time. She asked us to keep our eyes open. And since your Spark is already awake, you could help us figure out if it's something.

**S.P.A.R.K.:** [low chirp] Logged. Probably nothing. *[beat]* Definitely something.

**IMANI:** *[laughs]* Yeah. Okay. Let's find out together.

---

## Briefing (shown before first quest: a short, low-stakes introductory Echo tied to whichever building the player's Spark ignited near)

*"Professor Moon says every Spark's worth following. Yours just woke up near here, so let's see what it's telling you. Nothing to be scared of. Just go see what's interesting."* — Imani

## Debrief (shown after quest clear)

**IMANI:** See? Told you. That was just your Spark, doing exactly what it's supposed to do.
**IMANI:** *[quieter]* Keep an eye out for us, okay? If you notice anything... gray. You'll know it when you see it.

## Dev notes
- **Story item on first clear:** none yet. Chapter 0 is intentionally reward-light (XP/points only), since its job is onboarding and tone-setting, not plot-critical items. First story item should appear in Chapter 1 tied to Null.
- **Canon ties established here for future payoff:**
  - **"Every Spark's worth following"** is now Professor Moon's saying, the Academy's founding idea in one line, which the crew repeats. Reuse it (or a twisted version of it) later, especially if a lieutenant tries to corrupt or mock it.
  - Imani's own line, **"Wait. Look first."**, shows up here as "Wait. Look." when she spots the Spark.
  - S.P.A.R.K.'s dry "Definitely something" establishes its voice as clipped, a little deadpan, quietly more perceptive than it lets on. It is the same line it uses in the books.
  - The "gray" descriptor is planted here deliberately so Chapter 1's first real Hush encounter (Null) pays it off instead of introducing it cold.
  - Professor Moon's notebook about the Hush is planted for the Season 1 finale.
- **Code:** the game's onboarding guide (`components/onboarding/CrewGuide.tsx`) and chapter scripts (`game/world/chapter0.ts`, `chapter1.ts`) use Imani and S.P.A.R.K. (switched from Jaylen in December 2026).
