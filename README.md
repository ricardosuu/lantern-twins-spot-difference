# Lantern Twins

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ricardosuu/lantern-twins-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ricardosuu/lantern-twins-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures, almost the same. Almost. **Lantern Twins** is a spot-the-difference game across three hand-drawn canvas scenes — a lantern-lit harbour at dusk, a cottage garden in the morning, and a night market strung with festoon bulbs. Each scene hides 10 differences between the twins: a moon changes phase, a sail turns teal, the sun puts on sunglasses, a chef swaps his hat for a cap, a cat slips away.

Click either picture where they differ and the spot rings in green on both twins, with a big **REMAINING** counter ticking down in the HUD. Hits pay 100 points plus a streak bonus, wrong taps cost 25 and break your streak, and the hint lantern pulses over one hiding place for 60 points (on a cooldown, and a hinted find pays half). Clear a scene for a time bonus and a star rating, then match all 30 differences for your final rank. Fully keyboard-playable — arrows or WASD drive the crosshair, Enter marks, H hints, P pauses, R restarts, M mutes — with synthesized WebAudio chimes and no assets, libraries or network requests at all: every scene is painted procedurally on canvas.

## Run it

```sh
python3 -m http.server -d game 8080
```

Then open <http://localhost:8080> in a desktop browser. (Demo states for screenshots: `?scene=1&found=3`, `?scene=2&found=5`, `?scene=3&found=2`, `?win=1`.)

---
<sub>Entered on [make.fun](https://make.fun/?ref=dmbxhkt9&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
