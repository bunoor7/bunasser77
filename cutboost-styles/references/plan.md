# Writing a film

## As plain lines (start here)

A `.txt` file, one scene a line. `node scripts/list.mjs scenes` prints each kind with an example. The last line is the ending.
`#` at the start of a line hides it. `*stars*` mark the word that matters. `[ ]` holds a built-in picture or a file name.

## As a plan, when a scene needs more control

```json
{
  "style": "paper", "look": "candy", "size": "9:16", "mark": "@yourname",
  "scenes": [
    {"type": "title", "text": "فكرتك تستحق *فيديو*", "sub": "لا منشوراً فقط", "icon": "bulb", "dur": 3},
    {"type": "words", "text": "بلا تصوير | بلا *مونتاج* | بلا تعب"},
    {"type": "picture", "image": "photo.jpg", "text": "الجديد *وصل*"},
    {"type": "list", "text": "كل ما تحتاجه", "items": [{"icon": "pen", "text": "اكتب"}, {"icon": "play", "text": "استلم"}]},
    {"type": "number", "value": "+10", "text": "ستايلات جاهزة", "icon": "film"},
    {"type": "compare", "a": {"label": "قبل", "text": "أسبوع"}, "b": {"label": "بعد", "text": "جملة"}},
    {"type": "steps", "text": "الطريق", "items": ["تطلب", "تعاين", "تنشر"]},
    {"type": "quote", "text": "الستايل يوقف *الإصبع*", "by": "CutBoost"},
    {"type": "end", "text": "ابدأ *اليوم*", "sub": "cutboost.com/free", "icon": "rocket"}
  ]
}
```

| For the whole film | |
|---|---|
| `style`, `look` | see `styles.md` |
| `colors` | your brand over the look: `{"accent": "#C6FF3D"}`. Each style has its own colour names, listed in `styles.md` |
| `size` | `9:16` `16:9` `1:1` `4:5` or `1200x628` |
| `speed` | `1.2` is faster, `.8` slower |
| `bpm` | the tempo of your music, for the Beat style |
| `loop` | `true`: the end leads back into the start |
| `mark` | a small signature, such as your account name |
| `music`, `voice` | sound files next to the plan |
| `sfx` | `false` for no sound effects |

| For a scene | |
|---|---|
| `dur` | seconds. Left out, it is worked out from the number of words |
| `icon` or `image` | a built-in picture (`pictures.md`) or your own file |
| `text`, `sub`, `value`, `items`, `a`, `b`, `by` | as in the example |

## Fitting a voice-over

Write one scene for each sentence of the voice, set `dur` to the length of that sentence, then render with `--voice voice.mp3`.
The music, if there is any, steps back while the voice speaks.
