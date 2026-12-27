# When something goes wrong

| What you see | What to do |
|---|---|
| "no picture called ..." | `node scripts/list.mjs icons <word>`, or use the user's own file: `[photo.jpg]` |
| "this picture is not there" | Picture paths are read from the folder of the script file. Put the picture next to it |
| Words are too small | Too many for one scene. Split the line into two scenes |
| A scene passes too fast | Use a plan and give it `"dur"`, or `--speed .85` for the whole film |
| A line became the wrong scene | `node scripts/list.mjs scenes` shows the form of each one. In a plan, `"type"` decides |
| No browser found | Install Google Chrome, or set `CUTBOOST_STYLES_BROWSER` to the path of the browser |
| Memory is full, or it stops midway | Close other programs, add `--workers 1` |
| Too slow | `--draft` to check the timing, then the full size once |
| The file is too big | `--crf 23` makes it smaller |
| CapCut or Premiere shows wrong colours | Export with `--formats mov` |
| The effects cover the voice | They are lowered by themselves with `--voice`. `--sfx off` removes them |

`node scripts/doctor.mjs` checks the computer and prints the fix for anything missing.
