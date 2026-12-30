# How it was made

LittleRed started as a picture on a touch screen that shows the state of a home computer. His owner wanted him to move, then to have a place to live, then to have a life. The world in this repository was built over a few days at the end of December 2026.

## Who did what

**The owner** had the ideas and made the decisions. He said what he liked, what looked wrong and what should come next.

**Claude** (Anthropic's AI model) wrote the code, built the landscape and animals, tested the changes, installed them on the tablet and kept the notes. It worked through a remote connection to the owner's computers, inside limits he set: no administrator password, and a copy of every file on the tablet before changing it.

## What the conversation looked like

Most requests were one or two sentences. A few examples, in our words:

| The request | What it became |
|---|---|
| The block trees look fake | Trees and bushes made of single needles and leaves |
| Turn the island world inside out: a lake where the island was, land where the lake was | The valley you see now |
| Raccoons and crows should steal from his hoard, and get fried if he catches them | `hoard.js` |
| When do the squirrels come out and talk to the bunnies? | There were no squirrels yet. Less than an hour later there were |
| There is a loud hiss when he counts his treasure | A real bug, see below |

## What we learned

**Say what is wrong, not how to fix it.** "The cave looks like a square block with a round hole in it" was enough. The fix was boulders along the arch, moss, and hanging ivy.

**Look at pictures, not only at code.** Claude took screenshots from several angles and looked at them. Many mistakes were visible at once and would not have shown up in a test: a branch in front of the camera, a squirrel tail that looked like a pine cone.

**Measure on the real device.** One early version that ran well on a strong computer pushed the tablet to 80 °C in a test. Temperature and speed on the tablet itself are now part of every installation.

**Better can be cheaper.** The mountains were made of blocks. Halving the blocks would have cost roughly four times as much drawing work. One smooth shape looked better and needed less than the blocks did.

**Find the cause before turning something down.** The hiss was the waterfall. Its volume depended on how far away the camera was, and one camera shot stood right beside it. Making everything quieter would have hidden the bug.

**Make undo easy.** New versions came with a script that goes back to the one before. That makes it safe to try things.

**It is fine to throw things away.** For one morning he understood spoken commands, using a small speech network trained at home. It worked. But the list of words that opened along with it turned out to be all that was needed, so the microphone part was removed.

**Let it surprise you.** The owner asked for things to happen by themselves, and was happy not to be told about all of them. That made it more fun than a list of features.

## What it does not do

- It does not follow the real weather. The owner liked it better random.
- The dragon does not think. A list of actions, chance and a small memory decide what he does. On the real tablet, a language model on the home computer writes his diary from that memory once a night, along with a few lines for him to say.
