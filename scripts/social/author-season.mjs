#!/usr/bin/env node
/**
 * Season one storyboard source for the daily You & Me Kitchen films.
 *
 * The first two episodes are hand-finished JSON files. This file holds the
 * editorial plan for episodes 3–16 and expands the shared chrome (captions,
 * post copy, outro card, timing) so everyday edits only touch the prose.
 *
 *   node scripts/social/author-season.mjs           # write missing episode JSON
 *   node scripts/social/author-season.mjs --force   # refresh ep 3–16
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trackedRecipeUrl, xCharacterCount } from './links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const EPISODE_DIR = path.join(ROOT, 'social', 'episodes');
const force = process.argv.includes('--force');
const LEVELS = { 1: 'Easy start', 2: 'Building up', 3: 'Weekend project' };

/** Split a spoken passage into short caption beats without cutting words. */
function captionBeats(text, softMax = 86) {
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s|$)/g) ?? [text];
  const beats = [];
  /** Word-wrap a single clause that is still too long for a caption card. */
  const wrap = (clause) => {
    let current = '';
    for (const word of clause.trim().split(/\s+/)) {
      if (current && `${current} ${word}`.length > softMax) {
        beats.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) beats.push(current);
  };
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (sentence.length <= softMax) {
      beats.push(sentence);
      continue;
    }
    // Prefer a breath at a comma, colon or dash over an arbitrary word break.
    const clauses = sentence.match(/[^,;:—]+[,;:—]?/g) ?? [sentence];
    let current = '';
    for (const clause of clauses.map((entry) => entry.trim()).filter(Boolean)) {
      if (clause.length > softMax) {
        if (current) beats.push(current);
        current = '';
        wrap(clause);
      } else if (current && `${current} ${clause}`.length > softMax) {
        beats.push(current);
        current = clause;
      } else {
        current = current ? `${current} ${clause}` : clause;
      }
    }
    if (current) beats.push(current);
  }
  return beats;
}

function build(plan) {
  const { n, recipe, slug, name, emoji, minutes, level, vegetarian, hook, steps, outro } = plan;
  if (steps.length !== 3) throw new Error(`${slug}: expected exactly three steps`);
  const url = `https://youandme.pub/cook/${recipe}`;
  const xUrl = trackedRecipeUrl(recipe, 'x');
  const tiktokUrl = trackedRecipeUrl(recipe, 'tiktok');
  const diet = plan.diet ?? (vegetarian ? 'Vegetarian' : 'Contains meat');
  const accents = ['gold', 'tomato', 'jade'];
  const hookAccent = ['warm', 'jade', 'gold', 'tomato'][(n - 1) % 4];
  const scene = (id, kind, accent, spec) => ({
    id,
    kind,
    accent,
    minDuration: spec.minDuration ?? 6.8,
    tail: spec.tail ?? 0.65,
    kicker: spec.kicker,
    titleSize: spec.titleSize,
    title: spec.title.map(([text, em]) => (em ? { text, em: true } : { text })),
    ...(kind === 'step'
      ? {
          stage: {
            layout: 'step',
            emoji: spec.emoji,
            metric: spec.metric,
            metricSize: spec.metricSize,
            metricLabel: spec.metricLabel,
            metricNote: spec.metricNote,
          },
        }
      : kind === 'hook'
        ? {
            subtitle: spec.subtitle,
            stage: { layout: 'hook', emoji: spec.emoji, emoji2: spec.emoji2, stamp: '3 habits · 1 wok' },
          }
        : {
            stage: { layout: 'recipe', emoji, recipe: name, meta: `${minutes} min · ${LEVELS[level]} · ${diet}` },
            url: 'youandme.pub',
            urlNote: 'Free recipe, cook-along & timers. No sign-up.',
          }),
    narration: spec.narration,
    captions: captionBeats(spec.narration),
  });

  return {
    slug,
    episode: n,
    language: 'en',
    fps: 30,
    rate: 1,
    title: hook.postTitle,
    shortTitle: name,
    recipe,
    recipeUrl: url,
    posts: {
      x: `${hook.xLead} ${emoji}${plan.xEmoji ?? ''}\n\nFull free recipe + cook-along: ${xUrl}\n\n#ChineseCooking #HomeCooking #${plan.hashtag}`,
      tiktok: `${hook.tiktokLead} ${emoji} Full free recipe: ${tiktokUrl} #ChineseCooking #${plan.hashtag} #HomeCooking #CookingTips`,
    },
    scenes: [
      scene('hook', 'hook', hookAccent, {
        minDuration: 4.2,
        kicker: name.toUpperCase(),
        titleSize: hook.titleSize ?? 154,
        title: hook.title,
        subtitle: hook.subtitle,
        emoji,
        emoji2: plan.emoji2,
        narration: hook.narration,
      }),
      ...steps.map((step, index) =>
        scene(step.id, 'step', step.accent ?? accents[index], {
          ...step,
          emoji: step.emoji ?? emoji,
          titleSize: step.titleSize ?? 124,
          kicker: `0${index + 1} / 03 — ${step.kicker}`,
        }),
      ),
      scene('outro', 'outro', 'forest', {
        minDuration: 6.6,
        tail: 1.5,
        kicker: 'THE FULL RECIPE · FREE',
        titleSize: outro.titleSize ?? 142,
        title: outro.title,
        narration: outro.narration,
      }),
    ],
  };
}

const plans = [
  {
    n: 3, recipe: 'garlic-broccoli', slug: 'garlic-broccoli-bright', name: 'Garlic Broccoli',
    emoji: '🥦', emoji2: '🧄', minutes: 15, level: 1, vegetarian: true, hashtag: 'Broccoli',
    hook: {
      title: [['Green,', true], ['not grey.']], subtitle: 'Three habits. One bright plate of broccoli.',
      postTitle: 'Green, not grey: 3 habits for better garlic broccoli',
      xLead: 'Bright florets, mellow garlic. Three small habits make garlic broccoli taste restaurant-bright.',
      tiktokLead: 'Green, not grey: 3 small habits for bright, snappy garlic broccoli',
      narration: 'Garlic broccoli, without the bitter garlic. Three small habits make it vivid, snappy, and full of aroma.',
    },
    steps: [
      {
        id: 'blanch', accent: 'jade', kicker: 'BLANCH', title: [['Cut even.'], ['Boil bright.', true]],
        metric: '60–90s', metricSize: 116, metricLabel: 'UNTIL VIVID GREEN', metricNote: 'crisp-tender, not soft',
        narration: 'One: cut the broccoli into even florets. Blanch them in salted boiling water for sixty to ninety seconds, until vivid green and still crisp.',
      },
      {
        id: 'garlic', accent: 'gold', kicker: 'BLOOM THE GARLIC', title: [['Gentle garlic.'], ['Never brown.', true]],
        metric: '10–15s', metricSize: 120, metricLabel: 'PALE GOLD, FRAGRANT', metricNote: 'medium heat · keep it moving',
        narration: 'Two: warm the oil over medium heat. Bloom the minced garlic for ten to fifteen seconds, stirring nonstop, until fragrant and just pale gold.',
      },
      {
        id: 'finish', accent: 'tomato', kicker: 'THE GLOSS', title: [['Sauce in.'], ['Toss one minute.', true]],
        metric: '1 min', metricSize: 142, metricLabel: 'COAT, THEN SERVE', metricNote: 'soy · splash of water · sesame',
        narration: 'Three: turn the heat to high, add the broccoli, then soy sauce, sugar, salt and a splash of water. Toss for about a minute, finish with sesame oil, and serve.',
      },
    ],
    outro: { title: [['Bright.'], ['Snappy. Done.', true]], narration: 'Bright, snappy, and never bitter. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 4, recipe: 'hand-torn-cabbage', slug: 'hand-torn-cabbage-charred', name: 'Hand-Torn Cabbage',
    emoji: '🥬', emoji2: '🌶️', minutes: 15, level: 2, vegetarian: true, hashtag: 'Cabbage',
    hook: {
      title: [['Charred edges.', true], ['Bright vinegar.']], titleSize: 142,
      subtitle: 'Three habits. Real wok-style cabbage.',
      postTitle: 'Charred edges, bright vinegar: 3 habits for wok-style cabbage',
      xLead: 'Charred edges, a tingle of chili, and a bright black-vinegar finish. Three small habits make cabbage taste like the wok is roaring.',
      tiktokLead: 'Charred edges, bright vinegar: 3 small habits for smoky, snappy cabbage',
      narration: 'Smoky cabbage at home? It starts with dry leaves, a screaming hot wok, and one bold splash of black vinegar.',
    },
    steps: [
      {
        id: 'dry', accent: 'gold', kicker: 'PREP', title: [['Tear by hand.'], ['Dry it well.', true]],
        metric: 'DRY', metricSize: 152, metricLabel: 'BEFORE THE WOK', metricNote: 'rough edges catch the sauce',
        narration: 'One: tear the cabbage into rough, bite-size pieces. Wash it, then spin or pat it bone dry. Wet cabbage steams instead of charring.',
      },
      {
        id: 'sear', accent: 'tomato', kicker: 'THE SEAR', title: [['Leave it be.'], ['Let it char.', true]],
        metric: '30s', metricSize: 146, metricLabel: 'SPREAD. WAIT. TOSS.', metricNote: 'repeat until bright and blistered',
        narration: 'Two: get the empty wok very hot. Add oil, garlic and chili for five seconds. Add all the cabbage, toss once, then let it sit for thirty seconds before tossing again.',
      },
      {
        id: 'vinegar', accent: 'jade', kicker: 'THE VINEGAR', title: [['Vinegar at'], ['the hot rim.', true]],
        metric: '30s', metricSize: 142, metricLabel: 'TOSS & PLATE', metricNote: 'black vinegar, soy, pinch of sugar',
        narration: 'Three: pour black vinegar around the hot rim of the wok. Add soy sauce and a pinch of sugar, toss for thirty seconds, taste for salt, and plate immediately.',
      },
    ],
    outro: { title: [['Charred.'], ['Still crunchy.', true]], narration: 'Charred, tangy, and still crunchy. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 5, recipe: 'scallion-oil-noodles', slug: 'scallion-oil-noodles-slow', name: 'Scallion Oil Noodles',
    emoji: '🍜', emoji2: '🧅', minutes: 15, level: 1, vegetarian: true, hashtag: 'Noodles',
    hook: {
      title: [['Slow scallions.', true], ['Fast dinner.']], titleSize: 144,
      subtitle: 'Three habits. One glossy bowl.',
      postTitle: 'Slow scallions, fast dinner: 3 habits for scallion oil noodles',
      xLead: 'No stock. No meat. Just pantry staples and patience. Three small habits turn scallion oil into a whole bowl of noodles.',
      tiktokLead: 'Slow scallions, fast dinner: 3 small habits for glossy scallion oil noodles',
      narration: 'Scallion oil noodles: just a few pantry staples and a little patience. Three small habits make every strand unforgettable.',
    },
    steps: [
      {
        id: 'whites', accent: 'gold', kicker: 'THE WHITES', title: [['Cut. Mix.'], ['Start cold.', true]],
        metric: '3–4 min', metricSize: 116, metricLabel: 'LOW & SLOW', metricNote: 'scallion whites turn pale gold',
        narration: 'One: cut the scallions into short lengths, and mix light soy, dark soy, sugar and water. Start the scallion whites in cool oil over medium-low heat, turning often for three to four minutes.',
      },
      {
        id: 'greens', accent: 'jade', kicker: 'THE GREENS', title: [['Add the greens.'], ['Crisp & olive.', true]],
        metric: '3–4 min', metricSize: 116, metricLabel: 'DEEP GREEN, FRAGRANT', metricNote: 'lift out · save for the top',
        narration: 'Two: add the green lengths and fry for another three to four minutes, until deep olive-green and crisp at the edges. Lift them out and save every ribbon for the top.',
      },
      {
        id: 'toss', accent: 'tomato', kicker: 'THE TOSS', title: [['Soy in. Toss.'], ['Gloss every strand.', true]],
        metric: '30s', metricSize: 146, metricLabel: 'OFF THE HEAT', metricNote: 'loosen with a splash of noodle water',
        narration: 'Three: take the scallion oil off the heat. Pour in the soy mixture, then add the drained noodles and a splash of noodle water. Toss for about thirty seconds, until every strand is glossy. Top with the fried scallions.',
      },
    ],
    outro: { title: [['Slow oil.'], ['Fast bowl.', true]], narration: 'No stock, no meat, just aroma turned into dinner. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 6, recipe: 'tomato-tofu-soup', slug: 'tomato-tofu-soup-twenty', name: 'Tomato & Soft Tofu Soup',
    emoji: '🍲', emoji2: '🍅', minutes: 20, level: 1, vegetarian: true, hashtag: 'TofuSoup',
    hook: {
      title: [['Tangy, gentle,'], ['no stock needed.', true]], titleSize: 136,
      subtitle: 'Three habits. One warming bowl.',
      postTitle: 'Tangy, gentle, no stock needed: 3 habits for tomato tofu soup',
      xLead: 'A golden tomato broth, built from scratch in twenty minutes, with soft tofu in every spoonful. Three small habits make it taste slow-cooked.',
      tiktokLead: 'Tangy, gentle, no stock needed: 3 small habits for tomato & soft tofu soup',
      narration: 'A gentle, tangy tofu soup, built from ripe tomatoes in just twenty minutes. Three small habits make it taste slow-cooked.',
    },
    steps: [
      {
        id: 'tomatoes', accent: 'tomato', kicker: 'THE BROTH', title: [['Collapse the'], ['tomatoes.', true]],
        metric: '3–4 min', metricSize: 116, metricLabel: 'UNTIL JAMMY', metricNote: 'press with a spatula · salt helps',
        narration: 'One: cook the tomatoes with the scallion whites and a pinch of salt over medium-high heat for three to four minutes, pressing until they collapse into a thick, jammy sauce.',
      },
      {
        id: 'simmer', accent: 'gold', kicker: 'THE SIMMER', title: [['Add water.'], ['Keep it gentle.', true]],
        metric: '5 min', metricSize: 132, metricLabel: 'A LAZY SIMMER', metricNote: 'sugar, salt, white pepper',
        narration: 'Two: add water, a little sugar, salt and white pepper. Bring to a boil, then lower to a lazy simmer for five minutes, uncovered.',
      },
      {
        id: 'tofu', accent: 'jade', kicker: 'THE TOFU', title: [['Slide in tofu.'], ["Don't stir hard.", true]],
        metric: '2–3 min', metricSize: 116, metricLabel: 'WARMED THROUGH', metricNote: 'finish off the heat · sesame oil',
        narration: 'Three: slide in the soft tofu cubes and simmer very gently for two to three minutes. Taste, turn off the heat, add sesame oil and scallion greens, and ladle into bowls.',
      },
    ],
    outro: { title: [['A warm bowl'], ['in twenty.', true]], narration: 'Tangy broth, silky tofu, twenty minutes. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 7, recipe: 'seaweed-egg-drop-soup', slug: 'seaweed-egg-drop-ribbons', name: 'Seaweed & Egg-Drop Soup',
    emoji: '🥣', emoji2: '🥚', minutes: 10, level: 1, vegetarian: true, hashtag: 'EggDropSoup',
    hook: {
      title: [['Silky ribbons.'], ['Ten minutes.', true]], titleSize: 150,
      subtitle: 'Three habits. One cozy soup.',
      postTitle: 'Silky ribbons in 10 minutes: 3 habits for seaweed egg-drop soup',
      xLead: 'Wispy egg ribbons, toasted seaweed, a drop of sesame oil. Three small habits make the easiest ten-minute soup look fancy.',
      tiktokLead: 'Silky ribbons, ten minutes: 3 small habits for seaweed egg-drop soup',
      narration: 'Silky egg ribbons in a ten-minute seaweed soup. Three small habits, and one golden rule about stirring.',
    },
    steps: [
      {
        id: 'prep', accent: 'gold', kicker: 'PREP', title: [['Seaweed in bowls.'], ['Whisk the eggs.', true]],
        metric: '2 min', metricSize: 132, metricLabel: 'THE WHOLE PREP', metricNote: 'eggs smooth · seaweed divided',
        narration: 'One: divide the seaweed between two bowls and whisk the eggs until smooth. That is all the prep. A ten-minute soup should feel easy.',
      },
      {
        id: 'broth', accent: 'jade', kicker: 'THE BROTH', title: [['Season the boil.'], ['Drop to a bare simmer.', true]],
        metric: 'BARE', metricSize: 150, metricLabel: 'A GENTLE SIMMER', metricNote: 'small bubbles at the edge',
        narration: 'Two: bring the water to a boil and season with soy sauce, salt and white pepper. Reduce the heat to a bare simmer, with small bubbles at the edge of the pot.',
      },
      {
        id: 'ribbons', accent: 'tomato', kicker: 'THE RIBBONS', title: [['Pour thin.'], ['Wait five seconds.', true]],
        metric: '5s', metricSize: 146, metricLabel: 'BEFORE YOU STIR', metricNote: 'then one gentle push',
        narration: 'Three: hold a fork over the pot and pour the egg in a slow, thin stream. Wait five seconds, then push gently once to separate the ribbons. Off the heat, add sesame oil and scallion.',
      },
    ],
    outro: { title: [['Ten minutes.'], ['Silky ribbons.', true]], narration: 'Ten minutes, one pot, lots of silky ribbons. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 8, recipe: 'cucumber-wood-ear', slug: 'cucumber-wood-ear-crisp', name: 'Smashed Cucumber & Wood Ear Salad',
    emoji: '🥒', emoji2: '🍄', minutes: 20, level: 1, vegetarian: true, hashtag: 'CucumberSalad',
    hook: {
      title: [['Shatter. Salt.'], ['Dress. Done.', true]], titleSize: 150,
      subtitle: 'Three habits. No wok needed.',
      postTitle: 'Shatter, salt, dress, done: 3 habits for smashed cucumber salad',
      xLead: 'Cool, crunchy, tangy, a little garlicky. Three small habits turn smashed cucumber and wood ear into a no-wok dinner-table hero.',
      tiktokLead: 'Shatter, salt, dress, done: 3 small habits for smashed cucumber & wood ear salad',
      narration: 'Cool, crunchy, tangy, and no wok needed. Three small habits make this smashed cucumber salad a dinner-table hero.',
    },
    steps: [
      {
        id: 'wood-ear', accent: 'gold', kicker: 'THE WOOD EAR', title: [['Blanch quickly.'], ['Cool it cold.', true]],
        metric: '2 min', metricSize: 140, metricLabel: 'PLUMP & SILKY', metricNote: 'soak briefly, up to 30 minutes',
        narration: 'One: soak dried wood ear briefly, for no more than thirty minutes, until plump. Trim it, blanch for two minutes, then drain and cool in cold water.',
      },
      {
        id: 'cucumber', accent: 'jade', kicker: 'THE CUCUMBER', title: [['Smash. Salt.'], ['Let it drain.', true]],
        metric: '10 min', metricSize: 126, metricLabel: 'CRAGGY & CRISP', metricNote: 'rough edges hold the dressing',
        narration: 'Two: smash the cucumber with the flat side of a cleaver or a rolling pin until it cracks. Toss with a little salt in a colander and let it drain for ten minutes.',
      },
      {
        id: 'dress', accent: 'tomato', kicker: 'THE DRESSING', title: [['Punchy dressing.'], ['Five-minute rest.', true]],
        metric: '5 min', metricSize: 126, metricLabel: 'LET IT SIT', metricNote: 'black vinegar, soy, sesame, garlic',
        narration: 'Three: whisk black vinegar, soy sauce, sesame oil, sugar, garlic and salt. Squeeze the cucumber gently, then toss it with the wood ear, coriander and dressing. Rest for five minutes before serving.',
      },
    ],
    outro: { title: [['No wok.'], ['All crunch.', true]], narration: 'Cool, crunchy, punchy, and no stove. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 9, recipe: 'mapo-tofu', slug: 'mapo-tofu-glossy', name: 'Mapo Tofu',
    emoji: '🥘', emoji2: '🌶️', minutes: 25, level: 2, vegetarian: false, hashtag: 'MapoTofu',
    hook: {
      title: [['Silky tofu.'], ['Fiery, glossy sauce.'],], titleSize: 140,
      subtitle: 'Three habits. Big Sichuan flavour.',
      postTitle: 'Silky tofu, fiery glossy sauce: 3 habits for better mapo tofu',
      xLead: 'Silky tofu in a glossy, fiery bean sauce with a tingle of Sichuan pepper. Three small habits build a very big bowl of Sichuan flavour.',
      tiktokLead: 'Silky tofu, fiery glossy sauce: 3 small habits for better mapo tofu',
      narration: 'Mapo tofu: silky, spicy, and glossy enough to cling to every grain of rice. Three small habits build the whole dish.',
    },
    steps: [
      {
        id: 'warm', accent: 'gold', kicker: 'WARM THE TOFU', title: [['Warm gently.'], ['Leave it in the water.', true]],
        metric: '2 min', metricSize: 140, metricLabel: 'GENTLE & INTACT', metricNote: 'off the heat, keep it hot',
        narration: 'One: bring salted water to a gentle simmer, slide in the tofu cubes, and warm them for two minutes. Turn off the heat and leave the tofu in the water while you make the sauce.',
      },
      {
        id: 'paste', accent: 'tomato', kicker: 'CRISP & FRY', title: [['Crisp the pork.'], ['Fry the red paste.', true]],
        metric: '30–45s', metricSize: 112, metricLabel: 'RED OIL, DEEP AROMA', metricNote: 'crisp pork first · lower the heat',
        narration: 'Two: fry the pork mince until crisp in spots, breaking it up for two to three minutes. Push it aside and lower the heat. Add doubanjiang, black beans, garlic, ginger and scallion whites. Fry for thirty to forty-five seconds, until the oil turns red and smells deeply fragrant.',
      },
      {
        id: 'gloss', accent: 'jade', kicker: 'THE GLOSS', title: [['Slurry in thirds.'], ['Glossy, not runny.', true]],
        metric: '3–4 min', metricSize: 112, metricLabel: 'NUDGE, DON’T STIR HARD', metricNote: 'finish with ground Sichuan pepper',
        narration: 'Three: pour in the water and seasonings, drain the tofu, and slide the cubes in. Simmer gently for three to four minutes. Mix cornstarch with water, then add it in three additions, nudging the tofu between each, until the sauce turns glossy. Finish with ground Sichuan pepper and scallion greens.',
      },
    ],
    outro: { title: [['Silky. Fiery.'], ['Ready for rice.', true]], narration: 'Silky, fiery, glossy. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 10, recipe: 'home-braised-tofu', slug: 'home-braised-tofu-golden', name: 'Home-Style Braised Tofu',
    emoji: '🧈', emoji2: '🫑', minutes: 25, level: 2, vegetarian: false, hashtag: 'BraisedTofu',
    hook: {
      title: [['Golden outside.'], ['Saucy inside.', true]], titleSize: 148,
      subtitle: 'Three habits. A home-style braise.',
      postTitle: 'Golden outside, saucy inside: 3 habits for home-style braised tofu',
      xLead: 'Golden pan-fried tofu braised with wood ear and green pepper, in a savoury sauce that clings to every piece. Three small habits make it a dinner regular.',
      tiktokLead: 'Golden outside, saucy inside: 3 small habits for home-style braised tofu',
      narration: 'Golden tofu, a savoury braise, and vegetables that soak up every drop. Three small habits make home-style tofu a dinner regular.',
    },
    steps: [
      {
        id: 'fry', accent: 'gold', kicker: 'FRY THE TOFU', title: [['Press dry.'], ['Fry golden.', true]],
        metric: '3–4 min', metricSize: 116, metricLabel: 'PER SIDE, CRISP EDGES', metricNote: 'one layer · do not crowd',
        narration: 'One: press the tofu between paper towels for ten minutes, then cut it into thick pieces and pat it dry again. Pan-fry in a single layer for three to four minutes per side, until golden with crisp edges.',
      },
      {
        id: 'base', accent: 'tomato', kicker: 'BUILD THE BASE', title: [['Pork, garlic, ginger.'], ['Then the vegetables.', true]],
        metric: '1–2 min', metricSize: 116, metricLabel: 'BUILD THE BASE', metricNote: 'wood ear and green pepper next',
        narration: 'Two: in the same pan, stir-fry the pork, if using, for one to two minutes. Add garlic, ginger and scallion whites for fifteen seconds, then add the wood ear and green pepper and toss for one minute.',
      },
      {
        id: 'braise', accent: 'jade', kicker: 'THE BRAISE', title: [['Sauce in.'], ['Braise, then glaze.', true]],
        metric: '3–4 min', metricSize: 116, metricLabel: 'GENTLE SIMMER', metricNote: 'thicken · scatter scallion greens',
        narration: 'Three: return the tofu, pour in the soy and oyster sauce mixture, and bring to a gentle simmer. Cover and braise for three to four minutes. Stir in a cornstarch slurry for thirty seconds until the sauce coats the tofu. Finish with scallion greens and serve hot.',
      },
    ],
    outro: { title: [['Golden. Saucy.'], ['Comforting.', true]], narration: 'Golden, saucy, comforting. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 11, recipe: 'steamed-sea-bass', slug: 'steamed-sea-bass-pure', name: 'Cantonese Steamed Sea Bass',
    emoji: '🐟', emoji2: '🫚', minutes: 25, level: 2, vegetarian: false, hashtag: 'SteamedFish',
    diet: 'Contains fish',
    hook: {
      title: [['Pure steam.'], ['Exact timing.', true]], titleSize: 154,
      subtitle: 'Three habits. Restaurant-pure fish.',
      postTitle: 'Pure steam, exact timing: 3 habits for Cantonese steamed sea bass',
      xLead: 'The purest way to cook a whole fish: steam it briefly, then wake it up with hot oil, ginger and seasoned soy. Three small habits make it restaurant-pure.',
      tiktokLead: 'Pure steam, exact timing: 3 small habits for Cantonese steamed sea bass',
      narration: 'The purest way to cook a whole fish: brief steam, hot oil, and seasoned soy. Three small habits make it restaurant-worthy.',
    },
    steps: [
      {
        id: 'steam', accent: 'jade', kicker: 'THE STEAM', title: [['Dry the fish.'], ['Lift it on aromatics.', true]],
        metric: '7–8 min', metricSize: 112, metricLabel: 'HIGH HEAT, COVERED', metricNote: 'for a 600–700 g fish',
        narration: 'One: pat the fish very dry, score the thick sides, and rest it on ginger slices and scallion lengths so steam can circulate underneath. Once the steamer is at a full boil, steam over high heat for seven to eight minutes.',
      },
      {
        id: 'rest', accent: 'gold', kicker: 'THE REST', title: [['Rest two minutes.'], ['Dress the aromatics.', true]],
        metric: '2 min', metricSize: 140, metricLabel: 'KEEP IT COVERED', metricNote: 'then tip off the cloudy liquid',
        narration: 'Two: turn off the heat and let the fish rest, covered, for two minutes. Meanwhile, julienne the remaining ginger and scallion greens. Lift the fish out, tip off the cloudy steaming liquid, and scatter the aromatics over the top.',
      },
      {
        id: 'sizzle', accent: 'tomato', kicker: 'THE SIZZLE', title: [['Hot oil sizzle.'], ['Soy around, not on.', true]],
        metric: '10 sec', metricSize: 116, metricLabel: 'POUR WITH CARE', metricNote: 'seasoned soy around the fish',
        narration: 'Three: heat the oil until shimmering and carefully pour it over the aromatics. It will sizzle—keep hands and face back. Mix soy sauce, water and sugar, then pour it around the fish, not over the top, and serve.',
      },
    ],
    outro: { title: [['Tender. Clean.'], ['Quietly grand.', true]], narration: 'Tender, clean, quietly spectacular. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 12, recipe: 'pepper-pork', slug: 'pepper-pork-stir-fry', name: 'Pepper Pork Stir-Fry',
    emoji: '🫑', emoji2: '🥩', minutes: 20, level: 2, vegetarian: false, hashtag: 'PepperPork',
    hook: {
      title: [['Juicy pork.'], ['Snappy peppers.', true]], titleSize: 152,
      subtitle: 'Three habits. Your first proper stir-fry.',
      postTitle: 'Juicy pork, snappy peppers: 3 habits for your first proper stir-fry',
      xLead: 'Tender pork, crisp green peppers, a silky savoury glaze. Three small habits—starting with velveting—make your first proper stir-fry feel like a pro.',
      tiktokLead: 'Juicy pork, snappy peppers: 3 small habits for your first proper stir-fry',
      narration: 'Tender pork, crisp peppers, and a silky savoury glaze. Three small habits teach you the rhythm of a proper stir-fry.',
    },
    steps: [
      {
        id: 'velvet', accent: 'gold', kicker: 'VELVET THE PORK', title: [['Cut thin.'], ['Coat & rest.', true]],
        metric: '10 min', metricSize: 128, metricLabel: 'THE VELVETING STEP', metricNote: 'cornstarch, wine, light soy',
        narration: 'One: slice the pork thinly across the grain. Toss it with Shaoxing wine, light soy sauce, cornstarch, white pepper and a little oil. Leave it to rest for ten minutes.',
      },
      {
        id: 'sear', accent: 'tomato', kicker: 'THE SEAR', title: [['Hot wok.'], ["Sear, don't stew.", true]],
        metric: '1–2 min', metricSize: 116, metricLabel: 'LEAVE, THEN STIR', metricNote: 'blister the peppers next',
        narration: 'Two: get the wok very hot. Add oil, spread the pork in one layer, and leave it for twenty seconds before stir-frying for one to two minutes. Move it to a plate. Add the peppers and stir-fry until blistered and just tender.',
      },
      {
        id: 'toss', accent: 'jade', kicker: 'THE TOSS', title: [['Return. Sauce.'], ['Toss and shine.', true]],
        metric: '30s', metricSize: 146, metricLabel: 'GLOSSY & SAUCY', metricNote: 'soy, sugar, water · sesame finish',
        narration: 'Three: return the pork with the garlic and ginger and toss for fifteen seconds. Pour the soy, sugar and water mixture around the edge of the hot wok and toss for twenty to thirty seconds, until glossy and sauce-coated.',
      },
    ],
    outro: { title: [['Tender pork.'], ['Crisp peppers.', true]], narration: 'Tender pork, crisp peppers, dinner in twenty. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 13, recipe: 'shrimp-scrambled-eggs', slug: 'shrimp-scrambled-eggs-silky', name: 'Silky Shrimp & Eggs',
    emoji: '🍤', emoji2: '🥚', minutes: 15, level: 2, vegetarian: false, hashtag: 'ShrimpEggs',
    diet: 'Contains shellfish',
    hook: {
      title: [['Barely set.'], ['Silky every time.', true]], titleSize: 148,
      subtitle: 'Three habits. Gentle heat wins.',
      postTitle: 'Barely set, silky every time: 3 habits for shrimp & eggs',
      xLead: 'Soft, custardy eggs cradling sweet, bouncy shrimp. Three small habits—and the courage to stop early—turn everyday eggs into something silky.',
      tiktokLead: 'Barely set, silky every time: 3 small habits for shrimp & silky eggs',
      narration: 'Barely set eggs cradling sweet, bouncy shrimp. Three small habits turn everyday eggs into something restaurant-silky.',
    },
    steps: [
      {
        id: 'prep', accent: 'gold', kicker: 'PREP', title: [['Toss shrimp.'], ['Whisk eggs loose.', true]],
        metric: '5 min', metricSize: 128, metricLabel: 'JUST A QUICK REST', metricNote: 'wine, cornstarch, white pepper',
        narration: 'One: toss the shrimp with Shaoxing wine, cornstarch and a pinch of salt. Rest for five minutes. Whisk the eggs with water and salt until just blended—not frothy.',
      },
      {
        id: 'shrimp', accent: 'tomato', kicker: 'COOK THE SHRIMP', title: [['Shrimp first.'], ['Slide them into the egg.', true]],
        metric: '1–2 min', metricSize: 116, metricLabel: 'JUST PINK & OPAQUE', metricNote: 'tip into eggs · add sesame oil',
        narration: 'Two: cook the shrimp in oil over medium heat for one to two minutes, turning once, until pink and just opaque. Tip them into the bowl of eggs and stir in the sesame oil.',
      },
      {
        id: 'fold', accent: 'jade', kicker: 'THE GENTLE FOLD', title: [['Medium-low. Fold slowly.'], ['Stop early.', true]],
        metric: 'SOFT SET', metricSize: 118, metricLabel: 'GLOSSY, NO RAW POOLS', metricNote: 'residual heat finishes it',
        narration: 'Three: wipe the wok, add the remaining oil, and set it over medium-low heat. Pour in the egg and shrimp mixture. Push the setting edges inward and fold gently until glossy and almost set, with no pools of raw egg. Turn off the heat at once, scatter with scallion, and serve.',
      },
    ],
    outro: { title: [['Soft, glossy,'], ['and quick.', true]], narration: 'Soft, glossy, and gone in minutes. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 14, recipe: 'fish-fragrant-eggplant', slug: 'fish-fragrant-eggplant-yuxiang', name: 'Fish-Fragrant Eggplant',
    emoji: '🍆', emoji2: '🌶️', minutes: 25, level: 2, vegetarian: false, hashtag: 'Eggplant',
    hook: {
      title: [['No fish.'], ['All fragrance.', true]], titleSize: 158,
      subtitle: 'Three habits. Sweet, sour, garlicky.',
      postTitle: 'No fish, all fragrance: 3 habits for fish-fragrant eggplant',
      xLead: 'Sweet, sour, savoury, garlicky—no fish in sight. Three small habits turn eggplant into the most delicious misnomer in Sichuan cooking.',
      tiktokLead: 'No fish, all fragrance: 3 small habits for Sichuan fish-fragrant eggplant',
      narration: 'Sweet, sour, savoury, garlicky eggplant, with no fish in sight. Three small habits make yuxiang sauce unforgettable.',
    },
    steps: [
      {
        id: 'fry', accent: 'gold', kicker: 'FRY THE EGGPLANT', title: [['Salt-soak. Dry.'], ['Brown the eggplant.', true]],
        metric: '4–6 min', metricSize: 116, metricLabel: 'SOFT & GOLDEN', metricNote: 'pat very dry before oil',
        narration: 'One: soak the eggplant wedges in salted water for ten minutes to keep them from browning, then drain and pat them very dry. Fry in oil for four to six minutes, turning until soft and browned at the edges. Set aside.',
      },
      {
        id: 'yuxiang', accent: 'tomato', kicker: 'THE YUXIANG BASE', title: [['Crisp pork.'], ['Fry garlic & chili bean.', true]],
        metric: '30s', metricSize: 144, metricLabel: 'RED & FRAGRANT', metricNote: 'hold back half the garlic',
        narration: 'Two: crisp the pork in the same wok for two to three minutes. Lower the heat and push it aside. Add doubanjiang, half the garlic, the ginger and scallion whites. Fry for thirty seconds until red and fragrant.',
      },
      {
        id: 'finish', accent: 'jade', kicker: 'BRAISE & FINISH', title: [['Sweet-sour braise.'], ['Raw garlic last.', true]],
        metric: '2–3 min', metricSize: 120, metricLabel: 'THICK & GLOSSY', metricNote: 'black vinegar, sugar, soy',
        narration: 'Three: return the eggplant, pour in the vinegar, sugar, soy and a little water, and braise for two to three minutes. Thicken with a cornstarch slurry, turn off the heat, and stir in the remaining raw garlic and scallion greens.',
      },
    ],
    outro: { title: [['Silky eggplant.'], ['Big flavour.', true]], narration: 'Silky eggplant, big flavour, no fish required. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 15, recipe: 'braised-pork-belly', slug: 'red-braised-pork-belly', name: 'Red-Braised Pork Belly',
    emoji: '🍖', emoji2: '🧄', minutes: 95, level: 3, vegetarian: false, hashtag: 'RedBraisedPork',
    hook: {
      title: [['Lacquered.'], ['Spoon-tender.', true]], titleSize: 154,
      subtitle: 'Three habits. A weekend braise.',
      postTitle: 'Lacquered, spoon-tender: 3 habits for red-braised pork belly',
      xLead: 'Lacquered, spoon-tender cubes of pork belly, perfumed with ginger and star anise. A weekend braise that teaches the quiet art of hongshao.',
      tiktokLead: 'Lacquered, spoon-tender: 3 small habits for red-braised pork belly',
      narration: 'Lacquered, spoon-tender pork belly, perfumed with ginger and star anise. It takes time. Three small habits make the wait worth it.',
    },
    steps: [
      {
        id: 'brown', accent: 'gold', kicker: 'BLANCH & BROWN', title: [['Blanch. Dry.'], ['Brown the cubes.', true]],
        metric: '6–8 min', metricSize: 118, metricLabel: 'GOLDEN ON ALL SIDES', metricNote: 'sear in one layer',
        narration: 'One: cover the pork belly with cold water, bring it to a boil, and simmer for three minutes. Drain, rinse and pat dry. Brown the cubes in oil in one layer for six to eight minutes, turning until deeply golden.',
      },
      {
        id: 'braise', accent: 'tomato', kicker: 'THE BRAISE', title: [['Caramelise.'], ['Braise low and slow.', true]],
        metric: '60 min', metricSize: 126, metricLabel: 'BAREST SIMMER', metricNote: 'hot water · partly covered',
        narration: 'Two: add rock sugar, ginger, scallion whites and star anise. Stir for two minutes until the sugar melts into an amber glaze. Add Shaoxing wine, light soy, dark soy and hot water just to cover. Braise partly covered at the barest simmer for sixty minutes, turning now and then.',
      },
      {
        id: 'glaze', accent: 'jade', kicker: 'THE GLAZE', title: [['Uncover. Reduce.'], ['Spoon over the glaze.', true]],
        metric: '8–12 min', metricSize: 112, metricLabel: 'UNTIL IT CLINGS', metricNote: 'rest five minutes before serving',
        narration: 'Three: uncover the pot and raise the heat to medium-high. Simmer for eight to twelve minutes, spooning the sauce over the pork, until it thickens to a glossy syrup that coats the back of a spoon. Rest for five minutes, skim excess fat, and serve with rice and greens.',
      },
    ],
    outro: { title: [['Slow-cooked.'], ['Unforgettable.', true]], narration: 'Slow-cooked, lacquered, unforgettable. Get the full recipe, free, at youandme dot pub.' },
  },
  {
    n: 16, recipe: 'potato-beef-stew', slug: 'potato-beef-stew-one-pot', name: 'Potato & Beef Stew',
    emoji: '🥔', emoji2: '🥩', minutes: 90, level: 3, vegetarian: false, hashtag: 'BeefStew',
    hook: {
      title: [['One pot.'], ['Worth the wait.', true]], titleSize: 156,
      subtitle: 'Three habits. Tender beef, rich sauce.',
      postTitle: 'One pot, worth the wait: 3 habits for potato & beef stew',
      xLead: 'One pot, gentle heat, a deeply savoury sauce. Three small habits turn beef and potatoes into a Sunday-hug of a bowl.',
      tiktokLead: 'One pot, worth the wait: 3 small habits for potato & beef stew',
      narration: 'One pot, gentle heat, and a deeply savoury sauce. Three small habits turn beef and potatoes into a Sunday-kind of bowl.',
    },
    steps: [
      {
        id: 'sear', accent: 'gold', kicker: 'SEAR THE BEEF', title: [['Dry the beef.'], ['Sear it deep.', true]],
        metric: '2–3 min', metricSize: 116, metricLabel: 'EACH SIDE, IN BATCHES', metricNote: "don't crowd the pot",
        narration: 'One: pat the beef very dry. Sear it in batches, undisturbed for two to three minutes on each side, until deeply browned. Move it to a plate.',
      },
      {
        id: 'braise', accent: 'tomato', kicker: 'THE BRAISE', title: [['Onion & tomato.'], ['Add hot water. Braise.', true]],
        metric: '50 min', metricSize: 126, metricLabel: 'GENTLE, COVERED', metricNote: 'soy, wine, star anise',
        narration: 'Two: lower the heat and cook onion, ginger, garlic, scallion whites and star anise for two minutes. Add the tomato and cook until jammy. Return the beef with Shaoxing wine, soy sauce, brown sugar and enough hot water to barely cover. Bring to a boil, then simmer gently, covered, for fifty minutes.',
      },
      {
        id: 'potatoes', accent: 'jade', kicker: 'THE POTATOES', title: [['Add potatoes.'], ['Simmer until fork-tender.', true]],
        metric: '20–25 min', metricSize: 106, metricLabel: 'COVERED & LAZY', metricNote: 'then reduce, taste, and rest',
        narration: 'Three: add the potatoes, cover and cook for twenty to twenty-five minutes more, until both beef and potatoes are fork-tender. Uncover and simmer for about five minutes, until the sauce is glossy and coats a spoon. Taste for salt, and rest for five minutes before serving.',
      },
    ],
    outro: { title: [['Tender beef.'], ['Rich gravy.', true]], narration: 'Tender beef, rich gravy, one pot. Get the full recipe, free, at youandme dot pub.' },
  },
];

fs.mkdirSync(EPISODE_DIR, { recursive: true });
for (const plan of plans) {
  const episode = build(plan);
  if (xCharacterCount(episode.posts.x) > 280) throw new Error(`X post for ${episode.slug} is ${xCharacterCount(episode.posts.x)} weighted chars (max 280)`);
  if (episode.posts.tiktok.length > 2200) throw new Error(`TikTok caption for ${episode.slug} is too long`);
  const filename = path.join(EPISODE_DIR, `${String(plan.n).padStart(3, '0')}-${plan.recipe}.json`);
  if (fs.existsSync(filename) && !force) {
    console.log(`[season] keep   ${path.relative(ROOT, filename)}`);
    continue;
  }
  fs.writeFileSync(filename, `${JSON.stringify(episode, null, 2)}\n`);
  console.log(`[season] wrote  ${path.relative(ROOT, filename)} (${episode.scenes.length} scenes, ${episode.scenes.reduce((n, s) => n + s.narration.length, 0)} narration chars)`);
}
