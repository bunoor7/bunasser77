---
name: cutboost-styles
description: CutBoost Styles, the free video styles skill. Turns a short script into a finished motion video in any of ten hand-built styles (One Line, Beat, Paper Cut, Case File, Living Ink, Studio Light, Grid, Game, Solid, Zellige), each with three colour looks and its own sound effects. Built for Arabic first and equally good in English; exports vertical, wide, square or 4:5. Runs on the user's own computer, no account. Use when the user asks for a motion video, a styled reel, an explainer or an ad from text, names one of the styles, mentions CutBoost Styles / كت بوست ستايلات, or says "سوي فيديو بستايل", "ستايل موشن", "فيديو قص ولصق", "فيديو بكسل", "فيديو زخرفة", "حوّل السكربت إلى فيديو", "motion style", "paper cut video", "pixel video", "turn this script into a video".
---

# CutBoost Styles

A free skill by CutBoost. A script written as plain lines becomes a finished video. Run the commands from the folder that holds this file
(in Claude Code: `${CLAUDE_SKILL_DIR}`). Reply in the user's language, and never explain the technical parts unless asked.

## Prepare (first use only, do it yourself)

Run `node scripts/doctor.mjs`. If something is missing it prints the fix: say in one plain line what is missing, and ask before
installing a program. There is nothing to `npm install`.

## Make a video

1. **Write the script** as a `.txt` file, one scene a line, 5 to 9 scenes, in the user's own words. `*stars*` mark the one word that matters.
2. **Pick the style.** If they named one, use it. If not, choose from the table; do not ask.
3. **Look before rendering:** `node scripts/sheet.mjs film.txt --style paper --out "<user's folder>/check.jpg"`, open the picture and check
   that every word is complete and readable.
4. **Render:** `node scripts/render.mjs film.txt --style paper --size 9:16 --out "<user's folder>" --name film`, then give the user the file path.

## How to write each scene

| Scene | A line like this |
|---|---|
| Title | `فكرتك تستحق *فيديو* / لا منشوراً فقط [bulb]` |
| Words, one after another | `بلا تصوير \| بلا *مونتاج* \| بلا تعب` |
| List (2 to 6) | `كل ما تحتاجه: اكتب فكرتك [pen]، اختر الستايل [star]، استلم الفيديو [play]` |
| Number that counts | `+10 ستايلات جاهزة [film]` |
| Comparison | `قبل: أسبوع مونتاج [clock] مقابل بعد: جملة واحدة [bolt]` (English: `vs`) |
| Steps (up to 5) | `الطريق: تطلب [chat] > تعاين [eye] > تنشر [check]` |
| Picture | `[phone]` or the user's own file, `[photo.jpg]` |
| Quote | `«الستايل أول شيء *يوقف* الإصبع» - CutBoost` |
| Ending (the last line) | `ابدأ *اليوم* / cutboost.com/free [rocket]` |

`[ ]` takes a built-in picture by name, in Arabic or English: `references/pictures.md`, or `node scripts/list.mjs icons <word>`.

## The ten styles

| `--style` | Best for | `--look` |
|---|---|---|
| `line` رحلة الخط | stories, simple explainers, tips | sun night mint |
| `beat` ضربة | hooks, offers, fast ads | acid fire pop |
| `paper` قص ولصق | products, fashion, food | kraft candy olive |
| `archive` ملف القضية | documentaries, cases, history | sepia noir green |
| `ink` حبر حي | reflections, quotes, coffee, perfume | cotton sea rose |
| `studio` ضوء | apps, tech, premium launches | black white titan |
| `grid` شبكة | companies, events, reports | red blue night |
| `pixel` لعبة | games, contests, teaching | arcade sunset pocket |
| `iso` مجسّم | shops, delivery, property | candy mint sand |
| `zellige` زخرفة | Ramadan, Eid, invitations | emerald royal clay |

What each one looks like, how to write for it and its colour names: `references/styles.md`.

## Rules

- Never respell, translate or shorten the user's words without saying so. Never invent a number, a price or a quote.
- The video has sound effects but no music. Add the user's own with `--music file.mp3`, or turn effects off with `--sfx off`.
- Run one render at a time. `node scripts/render.mjs --help` lists every option.
