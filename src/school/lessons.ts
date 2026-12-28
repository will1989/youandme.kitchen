import type { Lesson } from './types'
import { WOK_HEAT_GUIDE } from './wokHeat.ts'

export const LESSONS: Lesson[] = [
  {
    id: 'setup',
    order: 1,
    title: 'Set up like a home cook',
    kicker: 'The 5-minute habit that prevents 90% of wok disasters',
    minutes: 4,
    bigIdea: 'Prep first. Cook second.',
    intro:
      'Chinese home cooks call it bèicài—having everything ready before the heat goes on. Once the wok is hot, there is no time to hunt for the garlic. Five minutes of setup buys you a calm, confident cook.',
    sections: [
      {
        title: 'Read the recipe once, with your hands',
        body:
          'Before you chop anything, read the whole recipe from start to finish. Then set out every ingredient in the order you will use it. Small bowls are your friends: one for the aromatics, one for the sauce, one for anything that cooks fast.',
        list: [
          'Group ingredients that go into the wok at the same moment on one plate.',
          'Mix any sauce in a small bowl before you turn on the heat.',
          'Beat eggs, measure water and open jars now—not with a smoking wok in front of you.',
        ],
      },
      {
        title: 'Cut things to the same size',
        body:
          'Even pieces cook evenly. A thick piece of chicken next to a thin one means one is raw while the other is rubber. “Bite-size” usually means about 2–3 cm—roughly two chopstick-widths. For stir-fries, cut vegetables into thin, even strips or wedges so they catch up with the meat.',
      },
      {
        title: 'Build a landing zone',
        body:
          'Have a clean plate or tray next to the stove for anything you take out of the wok. Many stir-fries cook one ingredient at a time, remove it, then bring everything back together. A landing zone keeps that rhythm quick and safe. Keep a damp cloth and a heatproof handle mitt within reach, and turn the extractor fan on before the oil heats.',
      },
    ],
    rule: {
      do: 'Chop, measure and arrange everything before the pan gets hot.',
      dont: 'Start heating the oil and then begin looking for a spoon.',
    },
    quiz: {
      question: 'The wok is hot and you realise the garlic is still unpeeled. What is the best habit to bring to next time?',
      options: [
        'Turn the heat to maximum and peel faster.',
        'Every ingredient is chopped and within reach before the burner is lit.',
        'Add the garlic whole at the end—it tastes the same.',
      ],
      answer: 1,
      explain:
        'Mise en place is the foundation of wok cooking. The wok waits for no one, but you are never behind when everything is already in its bowl.',
    },
    practiceRecipeId: 'tomato-egg',
  },
  {
    id: 'heat',
    order: 2,
    title: "Read your wok's heat",
    kicker: 'How to know when hot is hot enough—and what to do if you overshoot',
    searchTitle: "How hot should a wok be? Read your wok's heat",
    searchDescription:
      'Wok too hot or not hot enough? Heat a wok until a bead of water flicked into the dry pan sizzles away in about a second; oil should shimmer, then scallion sizzle. See the quick cues and fixes.',
    minutes: 4,
    bigIdea: 'Hot pan, cool head.',
    intro:
      'Most disappointing stir-fries are not a flavour problem; they are a temperature problem. A cool wok steams food instead of searing it. A screaming-hot wok can burn aromatics in seconds. Learning to read the cues lets you steer.',
    sections: [
      {
        title: 'Three heat levels, three jobs',
        body:
          'Think of wok heat in three rough zones rather than exact numbers—every stove is different.',
        list: [
          'Gentle (low): frying aromatics, warming eggs into silky curds, reducing a sauce.',
          'Medium-high: cooking protein and vegetables through with some browning.',
          'High: searing dry food in a thin layer, or adding sauce for a quick lift of steam.',
        ],
      },
      {
        title: 'Look, listen, smell',
        body:
          'Heat is something you sense, not just a dial number. When a bead of water flicked into a dry wok sizzles and evaporates in about a second, the pan is ready for oil and a fast stir-fry. Oil that shimmers and moves in thin ripples is hot. A small piece of scallion dropped in should start to sizzle at once—if it sits silently, the oil is not ready; if it blackens instantly, turn the heat down.',
      },
      {
        title: 'Your rescue plan',
        body:
          'Too hot? Do not keep stirring and hoping. Move the wok off the burner, turn the heat down, and add your next wet ingredient (vegetables or sauce) to cool the pan. Too cool? Remove the food, dry the wok, and reheat it properly. Also remember carry-over heat: a wok stays hot after the burner is off, which is why eggs are pulled while they still look a little soft.',
        list: [
          'Garlic turning tan? It is seconds from bitter—turn the heat down or take the wok off.',
          'If the wok starts smoking heavily, add oil only when it has cooled slightly; find out why it is smoking.',
          'Always dry wet food before it meets hot oil. Water makes oil spatter.',
        ],
      },
    ],
    rule: {
      do: 'Keep the wok moving and the food in a thin layer.',
      dont: 'Crowd a cool wok—three handfuls of vegetables will steam, not stir-fry.',
    },
    quiz: {
      question: 'Your aromatics are browning too fast and the oil is just starting to smoke. What is the best move?',
      options: [
        'Add a cup of cold water to the hot oil.',
        'Keep stirring—bits that are brown will taste richer.',
        'Slide the wok off the heat and let it cool before trying again.',
      ],
      answer: 2,
      explain:
        'Removing the wok from the heat stops the cooking immediately. Never add water to hot oil—it spatters. Burnt aromatics are bitter and cannot be rescued by stirring.',
    },
    practiceRecipeId: 'egg-fried-rice',
    quickGuide: WOK_HEAT_GUIDE,
  },
  {
    id: 'aromatics',
    order: 3,
    title: 'The flavour engine: scallion, ginger, garlic',
    kicker: 'Three humble ingredients that make a kitchen smell like home',
    minutes: 5,
    bigIdea: 'Start the dish before the main ingredient arrives.',
    intro:
      'Scallion, ginger and garlic are the opening notes of most Chinese dishes. Added to warm—not scorching—oil, they release fat-soluble aromas that season everything that follows. This step is called bàoxiāng, “exploding the fragrance”.',
    sections: [
      {
        title: 'Who does what',
        body:
          'They are not interchangeable, though they often appear together.',
        list: [
          'Scallion (cōng): fresh, sweet and oniony. The white parts go in early; green tops go in at the end for colour and bite.',
          'Ginger (jiāng): warm, citrusy and slightly pungent. It cuts the smell of fish and meat and adds a gentle heat that lingers.',
          'Garlic (suàn): sweet and nutty when gently fried, sharp and fiery when raw. Sliced garlic cooks more slowly than minced; keep pieces even.',
        ],
      },
      {
        title: 'The scent window',
        body:
          'Put aromatics into oil that is warm but not smoking—usually medium or medium-low heat. Stir constantly. In 10–30 seconds they go from raw to fragrant; the scallion whites soften and sweeten, the garlic turns pale gold, the ginger smells spicy and fresh. That is your window. Past it, garlic browns, then bitterness takes over.',
        cue: 'If you can smell it clearly across the kitchen, it is ready for the next ingredient.',
      },
      {
        title: 'Layering raw and cooked',
        body:
          'Some dishes want a fresh top note at the end. In mapo tofu or fish-fragrant eggplant, a portion of raw garlic is stirred in off the heat right before serving. It tastes sharp and alive against the deep braised sauce. So the rule is not “fry all garlic”; it is “choose what each addition is for”.',
      },
    ],
    rule: {
      do: 'Cook aromatics gently and pull them from the heat while they are still golden and fragrant.',
      dont: 'Leave minced garlic unattended in hot oil—it can go from pale to bitter in ten seconds.',
    },
    quiz: {
      question: 'How do you know the aromatics are ready for the next ingredient?',
      options: [
        'They are completely brown and crisp.',
        'The oil smells fragrant and the aromatics are just starting to turn pale gold.',
        'They have been in the pan for exactly five minutes.',
      ],
      answer: 1,
      explain:
        'The cue is fragrance plus the first hint of colour. Dark brown means burnt, and a timer alone cannot tell you how hot your stove runs.',
    },
    practiceRecipeId: 'garlic-broccoli',
  },
  {
    id: 'soy',
    order: 4,
    title: 'Soy sauce, decoded',
    kicker: 'Light, dark and everything in between—a tiny guide to a huge shelf',
    minutes: 4,
    bigIdea: 'Two bottles, two jobs.',
    intro:
      'Walk down a Chinese supermarket’s sauce aisle and you will see a dozen soy sauces. For everyday cooking, two are enough: light soy sauce for seasoning and dark soy sauce for colour and a deeper, rounder note. Knowing which to reach for changes a dish more than any fancy brand.',
    sections: [
      {
        title: 'Light soy: the seasoning',
        body:
          'Shēngchōu (生抽, “light soy sauce”) is the all-rounder. It is thin, salty and intensely savoury, with a clean, bright flavour. Use it to season stir-fries, noodles, marinades, dressings and dipping sauces. In most dishes it is the main salty liquid after (or instead of) salt.',
      },
      {
        title: 'Dark soy: the colour',
        body:
          'Lǎochōu (老抽, “dark soy sauce”) is thicker, darker and usually sweeter, with a heavier, more molasses-like taste. It is not just “light soy with extra salt”. Add it for the deep amber-red look of red-braised pork or home-style braised tofu—and use less than you would use light soy, or the dish tastes flat and too dark.',
      },
      {
        title: 'How to use them (and what to swap)',
        body:
          'A common pairing is light soy for seasoning and a small amount of dark soy for colour. Drizzle soy around the side of a hot wok rather than over wet vegetables so it hits the hot metal and blooms. Taste before adding salt: soy is salty. No dark soy? Dark soy is not necessary for a beginner pantry—a splash of light soy plus a little sugar and a pinch of brown sugar gives a hint of colour. No light soy? Regular all-purpose soy sauce or tamari works; start with slightly less as it may be saltier.',
        list: [
          'Light soy = seasoning: stir-fries, noodles, dressings, dipping sauces.',
          'Dark soy = colour and depth: braises, roasted dishes, red-braised dishes.',
          'Soy sauce is salty—taste before adding more salt.',
          'Tamari is a good gluten-free swap; check labels for wheat.',
        ],
      },
    ],
    rule: {
      do: 'Taste after adding soy sauce and adjust the salt around it.',
      dont: 'Use dark soy as a one-for-one substitute for light soy—it is sweeter and will darken everything.',
    },
    quiz: {
      question: 'Which bottle should you reach for when you want that deep amber-red colour in a red-braised dish?',
      options: ['Rice vinegar', 'Dark soy sauce', 'Toasted sesame oil'],
      answer: 1,
      explain:
        'Dark soy (lǎochōu) gives colour and a rounder, slightly sweet depth. Rice vinegar adds sourness; sesame oil is a finishing aroma, not a colouring sauce.',
    },
    practiceRecipeId: 'home-braised-tofu',
  },
  {
    id: 'rhythm',
    order: 5,
    title: 'The stir-fry rhythm',
    kicker: 'Why a crowded pan is a steamed pan—and how to keep the sizzle',
    minutes: 5,
    bigIdea: 'Thin layer, high heat, constant motion.',
    intro:
      'Stir-frying is not just “moving food around a pan”. It is a rhythm: hot dry wok, thin layer of food, short bursts of tossing, brief pauses to let a side brown. Master the rhythm and vegetables stay crisp while meat gets a savoury crust.',
    sections: [
      {
        title: 'Why crowding kills a stir-fry',
        body:
          'When food sits in a thick layer, the water it releases cannot escape fast enough. Instead of frying, it steams in its own juices. The pan cools, nothing browns, and vegetables turn limp. A wok or very wide skillet gives you more hot surface area; if your pan is small, cook in two batches. You want a single layer, or at most a layer shallow enough that you can see the bottom when you push the food aside.',
      },
      {
        title: 'The toss–pause–toss rhythm',
        body:
          'Add your ingredient in a thin layer. Toss once or twice to coat it in hot oil, then let it rest for a few seconds—that contact is where browning happens. Toss again, spread it out, pause. For vegetables this takes 1–3 minutes; for thin meat 1–2. Add sauce at the end, when the main ingredients are almost cooked, so it thickens quickly instead of watering them down.',
      },
      {
        title: 'Stage your ingredients',
        body:
          'Some ingredients need different times. The classic answer is to cook them separately and combine at the end.',
        list: [
          'Meat first, then remove it. It finishes while the vegetables catch up.',
          'Dense vegetables (peppers, broccoli stems) before leafy ones.',
          'Aromatics: quick and gentle at the start, or raw and sharp at the end depending on the dish.',
          'Sauces: near the end, unless the dish is a braise or soup.',
        ],
      },
    ],
    rule: {
      do: 'Use the widest pan you own and cook in batches if your vegetables do not fit in a generous single layer.',
      dont: 'Pour a pile of wet vegetables onto a small cool pan and call it a stir-fry.',
    },
    quiz: {
      question: 'Why does a large batch of vegetables often turn soggy instead of crisp?',
      options: [
        'Vegetables always release too much water and should be pre-boiled.',
        'Too much food drops the heat and traps steam.',
        'You need more sauce to make them crisp.',
      ],
      answer: 1,
      explain:
        'A crowded wok cannot shed steam quickly. The temperature plummets and the food braises rather than fry. Cook in batches or use a wider pan.',
    },
    practiceRecipeId: 'pepper-pork',
  },
  {
    id: 'balance',
    order: 6,
    title: 'Balance the four tastes',
    kicker: 'A cook’s compass for tasting, adjusting and making a dish yours',
    minutes: 4,
    bigIdea: 'Chinese cooks season to balance, not just to salt.',
    intro:
      'The familiar framework is sweet, sour, salty and savoury (umami), with a fifth note—numeric má-là “numbing heat”—in Sichuan cooking. A good dish usually has a clear main note and enough background to keep it interesting. The simplest way to learn balance is to taste at the end and ask what is missing, not “what can I add?”',
    sections: [
      {
        title: 'The four levers',
        body:
          'Each basic seasoning pulls a dish in a direction. Learn the levers, then adjust in small amounts.',
        list: [
          'Salty: salt, soy sauce, oyster sauce. Brings other flavours into focus.',
          'Sweet: sugar or rock sugar. Rounds sourness, softens harsh edges and helps with browning.',
          'Sour: black vinegar or rice vinegar. Cuts richness and wakes up the tongue.',
          'Savoury (umami): soy, fermented bean paste, mushrooms. Gives depth.',
          'Heat: chili and Sichuan pepper. Add at the end or in stages so it stays lively.',
        ],
      },
      {
        title: 'Taste and fix it',
        body:
          'Always taste with a clean spoon at the end of cooking. Bland? A pinch of salt first, then a little soy. Too sharp? A small pinch of sugar. Too sweet? A few drops of vinegar. Too flat? A splash of soy or a pinch of salt often does more than adding oil. Too salty? Dilute with a little unsalted liquid (water or stock) and add more of the main ingredient if you have it—do not try to fix it with sugar alone.',
      },
      {
        title: 'Sweet-sour-savoury: yúxiāng',
        body:
          'Fish-fragrant eggplant is named for the seasoning style traditionally used for fish: pickled chili, garlic, ginger, sugar and black vinegar. There is no fish in the dish. Taste the sauce before the eggplant goes back in: it should be sweet, sour and savoury all at once, with a savoury punch from the bean paste. The sugar and vinegar are not a dessert—they are there to sharpen the savoury flavours.',
      },
    ],
    rule: {
      do: 'Taste with a clean spoon and adjust in small pinches; you can always add more.',
      dont: 'Wait until the table to taste your cooking—sauces tighten and concentrate as they sit.',
    },
    quiz: {
      question: 'Your stir-fry tastes sharp and a little harsh. Which small addition is the best first fix?',
      options: [
        'A pinch of sugar to round the edges.',
        'A cup of water to dilute it.',
        'More vinegar to push through the sharpness.',
      ],
      answer: 0,
      explain:
        'Sugar rounds sour and harsh notes without adding liquid. Too much water would water down the whole dish; more vinegar would make it sharper still.',
    },
    practiceRecipeId: 'fish-fragrant-eggplant',
  },
]
