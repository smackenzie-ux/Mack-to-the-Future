# Mack to the Future

A 35-minute digital escape room for 10th grade advisory. Ms. Mack has decided that advisory lasts forever, and the only way out is the time machine in her secret lab. Teams get through three places (classroom, hallway, secret lab), open 13 locks (pop culture, Formula 1, world events and leaders, Dubai and the UAE, animals, biology, world flags, algebra, English 10 and modern world history), and use the 13 letters to set the time machine.

- Works on laptops, Chromebooks and phones. No sign-in.
- Progress is saved in the browser on that device only. If the leaderboard is on, the team name, locks opened, tries, hints, time, and how often the team left the tab go to Ms. Mack's Google Sheet. No student names are asked for.
- Each lock has two hints, and each hint costs 30 seconds. After 3 wrong tries on a lock, the next hint is free.
- Teams pick a time limit on the first screen: 20, 30, 35 or 40 minutes, or none. It starts on 35.
- Teams are named with the advisor's last name and a group number from 1 to 4, like Rahim1.
- The advisory leaderboard is at `#leaderboard` on the same link. It turns on when `SHEET_URL` in `index.html` has a Google Sheet web app address.
- If time runs out, teams can still finish.

## Put it online

1. **Settings → General → Danger Zone → Change visibility**: make the repository public.
2. **Settings → Pages**: under **Branch**, pick **main** and **/ (root)**, then **Save**.
3. After a minute or two the game is at https://smackenzie-ux.github.io/Mack-to-the-Future/

## Change something

Open `puzzles.js` to change the starting time limit (`minutes`: 20, 30, 35 or 40), the hint cost, a story, a clue or a hint. The answers are scrambled so students can't read them here, so changing a clue in a way that changes its answer needs a new scrambled answer too.
