import type { CookStep, RecipeIngredient, Tone } from './types'

export interface HeritageRecipe {
  id: string
  name: string
  chinese: string
  pinyin: string
  emoji: string
  tone: Tone
  category: string
  description: string
  time: number
  servings: number
  diet: string
  tradition: string
  story: string[]
  reality: string
  ingredients: RecipeIngredient[]
  steps: CookStep[]
  tip: string
  safety: string[]
}

export interface HeritageConcept {
  term: string
  chinese: string
  pinyin: string
  gloss: string
  text: string
}

export interface HeritagePrinciple {
  title: string
  text: string
}

export interface HeritageSource {
  title: string
  publisher: string
  href: string
  note: string
}

export const HERITAGE_RECIPES: HeritageRecipe[] = [
  {
    id: 'yam-lotus-congee',
    name: 'Chinese Yam & Lotus Seed Congee',
    chinese: '山药莲子粥',
    pinyin: 'Shānyào liánzǐ zhōu',
    emoji: '🍚',
    tone: 'gold',
    category: 'Breakfast & congee',
    description:
      'A soft, gently sweet breakfast bowl that turns a few pantry staples into something quietly comforting.',
    time: 50,
    servings: 3,
    diet: 'Vegan',
    tradition: 'A slow breakfast for ordinary mornings',
    story: [
      'Congee is less a fixed recipe than a way of feeding people: rice, water and patience, with whatever the kitchen offers stirred in. In many Chinese homes a bowl of soft rice porridge is how a morning begins—or how someone is welcomed back to the table after a long week.',
      'Chinese yam (shānyào) and lotus seeds are familiar ingredients in the Chinese food tradition of 食养 (shíyǎng), eating with care. Here they add a gentle sweetness and a pleasing softness to the rice. This is a calm breakfast to sit down for, not a remedy.',
    ],
    reality:
      'In traditional food culture, yam and lotus seeds are often described as gentle foods that support digestion. Those are cultural descriptions, not a diagnosis or a promise. This congee is simply a comforting bowl—not a treatment for any stomach condition.',
    ingredients: [
      { name: 'Chinese yam (nagaimo)', amount: '150 g', note: 'peeled and cut into 2 cm pieces' },
      { name: 'Dried lotus seeds', amount: '30 g', note: 'soaked; bitter green heart removed' },
      { name: 'Jasmine rice', amount: '80 g', note: 'rinsed and drained' },
      { name: 'Water', amount: '1.2 L' },
      { name: 'Red dates', amount: '4', note: 'pitted; optional', optional: true },
      { name: 'Rock sugar', amount: '15 g', note: 'optional', optional: true },
    ],
    steps: [
      {
        text: 'Rinse the rice and lotus seeds. If the lotus seeds still have a green heart, split them and remove it—it tastes bitter.',
        cue: 'The lotus seeds should look paler once the bitter centre is gone.',
      },
      {
        text: 'Put the rice, lotus seeds and water in a heavy pot. Bring to a lively simmer, then lower the heat so the surface only shivers.',
      },
      {
        text: 'Cover partly and simmer for 25 minutes, stirring now and then so the rice does not catch.',
        cue: 'The grains should be opening and the liquid turning cloudy.',
      },
      {
        text: 'While it cooks, peel the yam—wear gloves if your skin is sensitive—and cut it into bite-sized pieces. Add it to the pot with the red dates, if using.',
      },
      {
        text: 'Simmer for another 15–20 minutes, until the yam is completely tender and the congee is as thick as you like. Sweeten with rock sugar at the end, if using. Serve warm.',
      },
    ],
    tip: 'Congee thickens as it stands. Thin leftovers with a splash of water as you reheat them.',
    safety: [
      'Not a treatment for digestive problems: this is a culturally inspired everyday breakfast, not medical advice.',
      'Chinese yam must be peeled and cooked through. Wear gloves while peeling; the raw sap can irritate sensitive skin.',
      'If you are pregnant, breastfeeding, taking medicines or managing a health condition, speak with a qualified clinician about how traditional food ingredients fit your diet.',
      'For young children, serve a small portion at the right texture for their age and supervise them while eating.',
    ],
  },
  {
    id: 'tangerine-red-bean-soup',
    name: 'Tangerine Peel & Red Bean Sweet Soup',
    chinese: '陈皮红豆沙',
    pinyin: 'Chénpí hóngdòu shā',
    emoji: '🫘',
    tone: 'clay',
    category: 'Sweet soups',
    description:
      'A glossy Cantonese sweet soup scented with aged tangerine peel—slow-cooked red beans with a bright citrus lift.',
    time: 75,
    servings: 4,
    diet: 'Vegan',
    tradition: 'The Sunday sweet soup',
    story: [
      'In Guangdong and Hong Kong, tong sui—literally “sugar water”—is the bowl that ends a family meal or fills a wet afternoon. Red beans cook down until their skins soften and the pot turns velvety; a small piece of aged tangerine peel gives it a perfume that is hard to mistake.',
      '陈皮 (chénpí) is dried citrus peel aged for depth. In the food tradition it is valued for its aroma and for its 食养 associations. Here the peel is the star, so use a piece sold for cooking—not a dusty sachet discovered at the back of a cupboard.',
    ],
    reality:
      'Tangerine peel appears on China’s official list of food-and-medicine substances, and traditions attribute many qualities to it. That does not make this dessert a medicine. Think of it as a fragrant, sweet bowl: the peel adds aroma, and the beans add fibre and plant protein.',
    ingredients: [
      { name: 'Dried red beans', amount: '150 g', note: 'rinsed' },
      { name: 'Dried tangerine peel', amount: '1 piece, about 3 cm', note: 'food-grade; soaked and scraped' },
      { name: 'Water', amount: '1.5 L' },
      { name: 'Rock sugar', amount: '25–30 g', note: 'optional; adjust to taste', optional: true },
      { name: 'Fine salt', amount: '1 pinch', note: 'optional', optional: true },
    ],
    steps: [
      {
        text: 'Soak the red beans in plenty of water overnight, or for at least 4 hours, then drain. Soak the tangerine peel in warm water for 10 minutes, scrape off any thick white pith, and thinly slice it.',
      },
      {
        text: 'Put the beans and 1.5 litres of water in a heavy pot. Bring to a boil, then lower the heat and simmer, partly covered, for 40 minutes.',
      },
      {
        text: 'Add the tangerine peel and simmer for another 20–30 minutes, mashing some beans against the side of the pot with a wooden spoon until the soup turns thick and velvety.',
        cue: 'A spoon dragged across the pot should leave a slow, soft trail.',
      },
      {
        text: 'Add the rock sugar and a pinch of salt, if using. Stir until dissolved, taste, and add a splash of hot water if it has become thicker than you like. Serve warm or chilled.',
      },
    ],
    tip: 'Mash more beans for a smoother paste, or leave them whole for a looser soup—both are traditional.',
    safety: [
      'Sweet soups are a treat: rock sugar adds sweetness. If you are managing blood sugar, keep the portion small and seek personalised advice.',
      'Use only food-grade dried tangerine peel. If you are pregnant, breastfeeding, taking medicines or managing a health condition, ask a qualified clinician about traditional ingredients before making this a regular habit.',
      'Never leave a pot of cooked beans at room temperature for hours. Cool quickly, refrigerate within 2 hours and reheat thoroughly.',
    ],
  },
  {
    id: 'ginger-jujube-tea',
    name: 'Fresh Ginger & Jujube Tea',
    chinese: '姜枣茶',
    pinyin: 'Jiāng zǎo chá',
    emoji: '🫖',
    tone: 'tomato',
    category: 'Warm infusions',
    description:
      'A clear, gently sweet infusion of fresh ginger and red dates. Make a small pot on a cold afternoon.',
    time: 20,
    servings: 2,
    diet: 'Vegan',
    tradition: 'The first pot on a cold day',
    story: [
      'In many Chinese homes, the kitchen’s first answer to a chilly day is a small pot of ginger tea. Fresh ginger is sliced or crushed, red dates are split so their sweetness can escape, and the two simmer together until the kitchen smells warm and a little spicy.',
      'The drink belongs to the everyday tradition of 食养: paying attention to how food feels in the body. A hot cup can be a pleasure on a cold afternoon—without needing to be a cure for anything.',
    ],
    reality:
      'Ginger and jujubes have long histories in Chinese food tradition. A warm drink may feel soothing for a scratchy throat, but this tea does not treat colds, infections or pain. Some research on ginger for nausea is mixed; it is not a reason to replace medical care. If you like the taste, that is reason enough to make it.',
    ingredients: [
      { name: 'Fresh ginger', amount: '10 g', note: 'unpeeled, thinly sliced and lightly crushed' },
      { name: 'Dried red dates (jujubes)', amount: '4', note: 'pitted and slit open' },
      { name: 'Water', amount: '600 ml' },
      { name: 'Brown sugar', amount: '1 tsp', note: 'optional', optional: true },
    ],
    steps: [
      {
        text: 'Rinse the ginger and cut it into thin coins, then give each one a gentle crush with the flat of a knife. Rinse the dates and make a small slit in each so they release their sweetness.',
      },
      {
        text: 'Put the ginger, dates and water in a small saucepan. Bring to a boil, then lower the heat, cover and simmer gently for 8–10 minutes.',
        cue: 'The liquid should turn a pale amber and smell warmly of ginger.',
      },
      {
        text: 'Strain into two cups. Add brown sugar to taste, if using, and sip while warm.',
      },
    ],
    tip: 'For a softer sweetness, add a little brown sugar. Adults who prefer honey may stir in a spoonful once the tea has cooled slightly—but never give honey to a baby under 12 months.',
    safety: [
      'Not a cure for colds or a substitute for medical care. A warm drink may soothe a scratchy throat but will not treat an infection.',
      'Ginger does not suit everyone. If you take blood thinners, have gallstones or acid reflux, or are pregnant, ask a qualified clinician before drinking it regularly in larger amounts.',
      'Do not give honey to children under 12 months. Let hot drinks cool to sipping temperature and supervise young children.',
    ],
  },
  {
    id: 'snow-fungus-pear-soup',
    name: 'Snow Fungus & Pear Sweet Soup',
    chinese: '银耳雪梨羹',
    pinyin: "Yín'ěr xuělí gēng",
    emoji: '🍐',
    tone: 'jade',
    category: 'Sweet soups',
    description:
      'Silky snow fungus and soft pear in a light, clear broth—a gentle bowl for the dry days of autumn.',
    time: 60,
    servings: 3,
    diet: 'Vegan',
    tradition: 'A bowl for the autumn table',
    story: [
      'Snow fungus (yín’ěr, “silver ear”) is a ruffled dried fungus that turns translucent and silky when stewed. With pear, it becomes a lightly sweet soup that families serve warm or chilled, especially when the air turns dry.',
      'The pairing is a familiar picture of autumn in Chinese home cooking: pale, soft and quietly sweet. It is a bowl to make slowly, more about texture and comfort than about chasing a benefit.',
    ],
    reality:
      'Traditional food culture associates pear and white snow fungus with moistening the body in dry weather. There is no reliable evidence that this soup treats coughs or lung disease. Enjoy it as a gentle fruit soup; if a cough persists or you have trouble breathing, see a qualified clinician.',
    ingredients: [
      { name: 'Dried snow fungus', amount: '15 g', note: 'rinsed; hard base removed' },
      { name: 'Asian pears', amount: '2', note: 'about 500 g, peeled and cored' },
      { name: 'Water', amount: '1 L' },
      { name: 'Rock sugar', amount: '20–25 g', note: 'optional', optional: true },
      { name: 'Goji berries', amount: '1 tbsp', note: 'optional', optional: true },
    ],
    steps: [
      {
        text: 'Soak the snow fungus in a bowl of cold water in the fridge for 2–3 hours, until soft. Trim away the hard yellow base, tear the fungus into small frilly pieces, and rinse well.',
        cue: 'The fungus should be soft throughout, with no hard core left.',
      },
      {
        text: 'Put the fungus and 1 litre of water in a pot. Bring to a boil, then lower the heat and simmer, partly covered, for 25 minutes.',
      },
      {
        text: 'Cut the pears into bite-sized chunks and add them to the pot. Simmer for another 15 minutes, until the pear is tender and the broth feels slightly silky.',
        cue: 'The snow fungus should look translucent and feel tender, never crunchy.',
      },
      {
        text: 'Add the rock sugar and goji berries, if using, and simmer for 3–5 minutes more. Serve warm, or cool and chill.',
      },
    ],
    tip: 'A long, slow simmer gives snow fungus its silky texture; a rolling boil can break it apart.',
    safety: [
      'This soup does not treat coughs or lung disease. If a cough lasts more than a few weeks, or you have difficulty breathing, seek medical advice.',
      'Soak snow fungus only in the fridge for 2–3 hours, never at room temperature or overnight. Discard any that is slimy or smells sour, cook it thoroughly, and eat leftovers within 2 days.',
      'Rock sugar is still sugar. If you have diabetes or are watching blood sugar, keep the portion small or leave it out.',
      'The fungus is chewy: cut it small for young children and supervise them while they eat.',
    ],
  },
  {
    id: 'black-sesame-paste',
    name: 'Black Sesame Paste',
    chinese: '黑芝麻糊',
    pinyin: 'Hēi zhīma hú',
    emoji: '🥣',
    tone: 'plum',
    category: 'Sweet pastes',
    description:
      'Warm, nutty and deeply toasted—a simple sesame paste to stir together in a small saucepan.',
    time: 25,
    servings: 2,
    diet: 'Vegan · sesame',
    tradition: 'A spoonful of something toasty',
    story: [
      'Black sesame is a quiet presence in Chinese kitchens—sprinkled over rice balls, folded into steamed buns, or ground with rice and sugar into a warm, nutty paste. Its deep black sheen has made it a symbol of nourishment and, by tradition, of hair and longevity.',
      'In Cantonese and other southern kitchens, sesame paste is often a small bowl between courses, or a comforting sweet snack on a cool evening. Toasting the seeds slowly is the whole art: it turns a plain ingredient into something that smells like toasted nuts.',
    ],
    reality:
      'You may have heard that black sesame makes hair thicker or stops it turning grey. That is a widely repeated tradition, not an established clinical effect. Black sesame does provide healthy fats, protein, calcium and fibre—enjoy it for its flavour, not as a hair treatment.',
    ingredients: [
      { name: 'Black sesame seeds', amount: '60 g', note: 'toasted' },
      { name: 'Glutinous rice flour', amount: '25 g', note: 'or ordinary rice flour for a lighter paste' },
      { name: 'Water', amount: '500 ml' },
      { name: 'Brown sugar', amount: '25 g', note: 'adjust to taste' },
      { name: 'Fine salt', amount: '1 pinch', note: 'optional but brings out the nuttiness', optional: true },
    ],
    steps: [
      {
        text: 'Toast the sesame seeds in a dry wok or frying pan over low heat for 4–6 minutes, stirring constantly until fragrant and a few seeds begin to pop. Tip immediately onto a plate to cool.',
        cue: 'The seeds should smell toasted and nutty. If they smell sharp or burnt, start again with less heat.',
      },
      {
        text: 'Grind the cooled sesame seeds with 250 ml of the water in a blender until as smooth as you can get them. Stir the rice flour with the remaining 250 ml water until no lumps remain.',
      },
      {
        text: 'Pour the sesame mixture into a saucepan. Bring to a gentle simmer over medium-low heat, stirring, then stir in the rice-flour mixture.',
        cue: 'Keep stirring as it thickens; the paste catches easily at the bottom.',
      },
      {
        text: 'Simmer for 3–5 minutes, stirring, until the paste is glossy and thick enough to coat the back of a spoon. Stir in the brown sugar and salt to taste, and serve warm.',
      },
    ],
    tip: 'Toast the sesame in small batches over low heat and stir constantly—burnt seeds turn bitter very quickly.',
    safety: [
      'Sesame is a common allergen. Do not eat this if you are allergic to sesame; check labels if you are avoiding cross-contact.',
      'Black sesame does not treat or prevent hair loss or greying. It is a food, not a hair-loss treatment.',
      'The paste is thick and the seeds are small: serve very young children a thin, cooled spoonful at a texture appropriate for their age, and supervise them.',
      'Do not let the paste sit warm for hours. Cool leftovers quickly, refrigerate, and reheat fully.',
    ],
  },
  {
    id: 'millet-pumpkin-porridge',
    name: 'Millet & Pumpkin Porridge',
    chinese: '小米南瓜粥',
    pinyin: 'Xiǎomǐ nánguā zhōu',
    emoji: '🎃',
    tone: 'gold',
    category: 'Breakfast & congee',
    description:
      'Golden, soft and naturally sweet—millet and pumpkin make an easy everyday bowl with very little fuss.',
    time: 35,
    servings: 3,
    diet: 'Vegan',
    tradition: 'The golden bowl on an everyday table',
    story: [
      'Millet is one of the oldest grains cultivated in northern China, and yellow pumpkin is a favourite partner in home porridge. Simmered together with plenty of water, they collapse into a soft, golden bowl that tastes naturally sweet.',
      'This is everyday home cooking rather than festival food: a simple breakfast or light supper, made from things that keep well in the cupboard. A few red dates, if you have them, add a mellow fragrance.',
    ],
    reality:
      'Millet and pumpkin are often described as “gentle on the stomach” in Chinese food tradition. That does not make this porridge a remedy for gastritis or any other condition. It is soft and easy to enjoy, but it is still a carbohydrate-rich bowl; if you manage your blood sugar, pay attention to portion size.',
    ingredients: [
      { name: 'Millet', amount: '100 g', note: 'rinsed and drained' },
      { name: 'Pumpkin', amount: '250 g', note: 'peeled, seeded and cut into 2 cm chunks' },
      { name: 'Water', amount: '1.2 L' },
      { name: 'Red dates', amount: '4', note: 'pitted; optional', optional: true },
    ],
    steps: [
      {
        text: 'Rinse the millet in a sieve until the water runs clear, then drain. Put it in a heavy pot with 1.2 litres of water and bring to a boil.',
      },
      {
        text: 'Lower the heat and simmer, partly covered, for 15 minutes, stirring every few minutes so the millet does not stick.',
        cue: 'The grains should have swollen and the surface should look like a loose, bubbly porridge.',
      },
      {
        text: 'Add the pumpkin and red dates, if using. Simmer for another 12–15 minutes, until both the millet and pumpkin are completely soft.',
        cue: 'A spoon pressed against the pumpkin should mash it without resistance.',
      },
      {
        text: 'For a smoother bowl, mash the pumpkin into the porridge with the back of a spoon. If it has thickened too much, loosen with a splash of hot water. Serve warm.',
      },
    ],
    tip: 'Millet can catch at the bottom of the pot—use a heavy pan and give it a stir every few minutes.',
    safety: [
      'This is not a treatment for stomach conditions or a therapeutic diet. If you have persistent digestive symptoms, seek medical advice.',
      'Porridge is rich in carbohydrates and soft, so it can raise blood sugar quickly. If you have diabetes or blood-sugar concerns, ask a clinician or dietitian how to fit it into your meals.',
      'Spoon-feed young children a suitably soft, cooled portion and supervise them while they eat.',
    ],
  },
  {
    id: 'four-treasure-soup',
    name: 'Four-Treasure Soup',
    chinese: '四神汤',
    pinyin: 'Sì shén tāng',
    emoji: '🍲',
    tone: 'clay',
    category: 'Heritage soups',
    description:
      'A clear, savoury broth built on four gentle ingredients—poria, euryale seed, lotus seed and Chinese yam.',
    time: 80,
    servings: 4,
    diet: 'Meat or mushroom option',
    tradition: 'A slow Sunday pot, inspired by a classic pairing',
    story: [
      'A pot of sì shén tāng, or “four-treasure soup”, is a familiar picture of slow home cooking in southern China. The four treasures are traditionally named as fúlíng (poria), qiànshí (euryale seed), liánzǐ (lotus seed) and shānyào (Chinese yam).',
      'Some families add pork ribs for a savoury broth; others keep the pot meat-free with dried mushrooms. This is a heritage-inspired home soup, not a fixed prescription. The ingredients vary between families, shops and regions—and that variation is part of the tradition.',
    ],
    reality:
      'Traditional Chinese medicine often discusses this combination in terms of strengthening the spleen and clearing dampness. In TCM those are functional ideas, not the same as a Western medical diagnosis, and there is no high-quality evidence that this soup treats disease. If you have kidney disease, take diuretics or other regular medicines, or are pregnant, get advice before using herbal soup ingredients.',
    ingredients: [
      { name: 'Dried poria (fúlíng)', amount: '15 g', note: 'food-grade' },
      { name: 'Dried euryale seed (qiànshí)', amount: '20 g', note: 'food-grade' },
      { name: 'Dried lotus seeds', amount: '20 g', note: 'bitter green heart removed' },
      { name: 'Dried Chinese yam (shānyào)', amount: '20 g', note: 'or 150 g fresh yam, added in the last 20 minutes' },
      { name: 'Pork ribs', amount: '400 g', note: 'or 8 dried shiitake mushrooms for a meat-free pot' },
      { name: 'Fresh ginger', amount: '3 slices' },
      { name: 'Water', amount: '2 L' },
      { name: 'Fine salt', amount: 'to taste' },
    ],
    steps: [
      {
        text: 'Rinse the poria, euryale seed, lotus seeds and dried yam. Soak them in cool water for 30 minutes, then drain. If you are using pork ribs, blanch them in boiling water for 2 minutes and rinse away any scum.',
        cue: 'The soaking water will look slightly cloudy. That is normal; use fresh water for the soup.',
      },
      {
        text: 'If you are using dried mushrooms instead of ribs, soak them in 300 ml of warm water for 20 minutes. Keep the soaking liquid, strain it, and add it to the soup pot later for depth.',
      },
      {
        text: 'Put the soaked dried ingredients, ribs or mushrooms, ginger and 2 litres of water in a heavy soup pot. Bring to a boil, skim off any foam, then lower the heat and simmer very gently for 60 minutes, partly covered.',
        cue: 'The broth should shiver rather than roll. A hard boil makes it cloudy and can break the ingredients apart.',
      },
      {
        text: 'Add the mushroom soaking water if using, and if you chose fresh yam add it now. Simmer for another 15–20 minutes, until the pork is fully cooked and tender or the mushrooms are soft and savoury. The lotus seeds and euryale seeds should be tender all the way through.',
        cue: 'Taste a lotus seed: it should give way easily, with no hard centre.',
      },
      {
        text: 'Season with salt to taste. Serve the broth with the cooked ingredients in bowls. Cool leftovers quickly, refrigerate and reheat fully before eating.',
      },
    ],
    tip: 'For a vegetarian pot, dried shiitake mushrooms give a full, savoury broth. Their soaking water is the secret to the depth.',
    safety: [
      'This is a heritage-inspired soup, not a prescribed herbal formula. Do not use it to treat illness or replace medicines.',
      'Use only food-grade ingredients. If you are pregnant or breastfeeding, take diuretics or other regular medicines, or have a kidney or liver condition, ask a qualified clinician before making this a regular soup.',
      'Do not give herbal soups to infants or use them as a tonic for children. Bones can be a choking risk, so supervise young children and keep portions safe.',
      'Cook pork thoroughly. Cool leftovers promptly, refrigerate them, and reheat to steaming.',
    ],
  },
  {
    id: 'mung-bean-lily-soup',
    name: 'Mung Bean & Lily Bulb Soup',
    chinese: '绿豆百合汤',
    pinyin: 'Lǜdòu bǎihé tāng',
    emoji: '🍵',
    tone: 'jade',
    category: 'Sweet soups',
    description:
      'Soft mung beans and tender lily bulbs in a light, cooling bowl—simple, refreshing and good served chilled.',
    time: 45,
    servings: 4,
    diet: 'Vegan',
    tradition: 'A summer bowl, served cool',
    story: [
      'On hot summer days, a bowl of green mung bean soup is a familiar sight across much of China. The small green beans split and soften as they simmer, turning the water cloudy and faintly sweet. Dried lily bulbs add a delicate fragrance and a soft, almost buttery bite.',
      'Families serve it warm after dinner or chilled in summer, often with a strip of tangerine peel or a little rock sugar. It is the kind of food that belongs beside an open window—a small ritual for slowing down in the heat.',
    ],
    reality:
      'The idea that mung beans “clear heat” belongs to traditional food language. It is not the same as cooling your body or preventing heatstroke, and there is no good evidence that this soup treats inflammation or infection. It is a refreshing, fibre-rich food—especially welcome when served cool. In real heat, drink water and get out of the heat.',
    ingredients: [
      { name: 'Dried mung beans', amount: '120 g', note: 'rinsed' },
      { name: 'Dried edible lily bulbs', amount: '25 g', note: 'rinsed; food-grade only' },
      { name: 'Water', amount: '1.4 L' },
      { name: 'Rock sugar', amount: '20 g', note: 'optional', optional: true },
      { name: 'Dried tangerine peel', amount: '1 thin strip', note: 'optional', optional: true },
    ],
    steps: [
      {
        text: 'Rinse the mung beans and lily bulbs. Put the beans, tangerine peel if using, and 1.4 litres of water in a heavy pot and bring to a boil.',
      },
      {
        text: 'Lower the heat and simmer, partly covered, for 15 minutes, until some beans begin to split.',
        cue: 'You should see small cracks opening in the green skins.',
      },
      {
        text: 'Add the lily bulbs and simmer for another 15–20 minutes, stirring now and then, until the beans are tender and the liquid is lightly cloudy and fragrant.',
        cue: 'A bean pressed between your fingers should mash easily.',
      },
      {
        text: 'Stir in the rock sugar, if using, until dissolved. Serve warm, or cool to room temperature and refrigerate until chilled. Add a splash of cold water if the soup has thickened.',
      },
    ],
    tip: 'Do not add salt during cooking; it can keep the beans from softening. A little sugar at the end is plenty.',
    safety: [
      'Not a treatment for heatstroke, inflammation or infection. In hot weather, drink water and get out of the heat; seek emergency care for confusion, fainting or very high body temperature.',
      'Use only edible lily bulbs, never ornamental lilies. Lilies are toxic to cats, so keep the bulbs and the finished soup away from pets.',
      'Cook the beans thoroughly. Refrigerate leftovers promptly and eat within 2 days; reheat fully if serving warm. If you have diabetes or blood-sugar concerns, leave out or limit the sugar.',
    ],
  },
]

export const HERITAGE_MAP: ReadonlyMap<string, HeritageRecipe> = new Map(
  HERITAGE_RECIPES.map((recipe) => [recipe.id, recipe]),
)

export const HERITAGE_CONCEPTS: HeritageConcept[] = [
  {
    term: 'Qi & blood',
    chinese: '气血',
    pinyin: 'qì xuè',
    gloss: 'Vitality, in the traditional view',
    text: 'In Chinese food tradition, qi and blood describe how lively and well-nourished a person seems—not a laboratory test. Traditional cooks choose foods they describe as nourishing, but those ideas cannot diagnose or treat anaemia or any other condition.',
  },
  {
    term: 'Spleen & stomach',
    chinese: '脾胃',
    pinyin: 'pí wèi',
    gloss: 'Digestion and appetite, in everyday language',
    text: 'Traditionally the “spleen” is about how well you take in and transform food and drink—closer to digestion and appetite than to the organ’s role in Western medicine. Warm, soft foods are often described as kind to the spleen and stomach; that is a cultural description, not a diagnosis.',
  },
  {
    term: 'Warm & cool',
    chinese: '寒热',
    pinyin: 'hán rè',
    gloss: 'A felt quality of food, not a fever',
    text: 'Ginger is called warm; mung beans are called cool. These are impressions in the food tradition, not measurements of temperature. A “warming” tea will not cure a cold, and a “cooling” soup does not prevent heatstroke. Let the idea guide your curiosity, not a medical decision.',
  },
  {
    term: 'Black foods',
    chinese: '黑色食物',
    pinyin: 'hēi sè shí wù',
    gloss: 'Symbolism on the plate',
    text: 'Black sesame, black beans and wood ear are often linked in tradition with the kidneys and with strong hair. It is a meaningful picture—and a delicious category—but there is no reliable evidence that eating black foods turns grey hair dark or prevents hair loss.',
  },
]

export const HERITAGE_PRINCIPLES: HeritagePrinciple[] = [
  {
    title: 'A table, not a clinic',
    text: 'This collection shares food traditions and recipes. It does not diagnose, treat, cure or prevent any disease, and it is no substitute for care from a qualified health professional.',
  },
  {
    title: 'Read the kitchen notes',
    text: 'Use only food-grade ingredients and ordinary kitchen amounts. Every recipe has its own safety notes. If you have an allergy, read the ingredient list and labels carefully before you start.',
  },
  {
    title: 'Ask before making it routine',
    text: 'If you are pregnant or breastfeeding, take medicines, or live with a health condition, ask a qualified clinician how an ingredient fits your diet before eating it regularly.',
  },
  {
    title: 'Keep babies out of the herbal pot',
    text: 'Do not give herbal tonics, supplements or “nourishing” soups to babies. Never give honey to a child under 12 months. For young children, serve ordinary food at the right texture and age-appropriate portion.',
  },
  {
    title: 'Know when to stop',
    text: 'If symptoms are severe, keep getting worse or do not settle, or if you have trouble breathing, chest pain, fainting or another emergency sign, seek qualified medical care promptly.',
  },
]

export const HERITAGE_SOURCES: HeritageSource[] = [
  {
    title: '既是食品又是药品的物品名单 (2002)',
    publisher: 'National Health Commission of China',
    href: 'https://www.nhc.gov.cn/wjw/gfxwj/200203/5e9768a72af64db89acb45fe30a810af.shtml',
    note: 'The official list that includes Chinese yam, lily bulb, euryale seed, poria, lotus seed, black sesame, tangerine peel and coix seed.',
  },
  {
    title: '关于地黄等 4 种按照传统既是食品又是中药材的物质的公告 (2024)',
    publisher: 'National Health Commission of China',
    href: 'https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml',
    note: 'A later official notice adding four more traditional food-and-medicine substances. Included for context; this collection does not use them.',
  },
  {
    title: 'High Risk Food: Honey and Infant Botulism',
    publisher: 'Centre for Food Safety, Hong Kong',
    href: 'https://www.cfs.gov.hk/english/whatsnew/whatsnew_act/High_Risk_Food_faq.html',
    note: 'Why honey is not safe for children under 12 months. This safety rule applies to every recipe here.',
  },
  {
    title: 'Chinese cuisine: knowledge and practices of the Chinese people regarding the preparation and enjoyment of food',
    publisher: 'UNESCO Intangible Cultural Heritage',
    href: 'https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444',
    note: 'The 2026 inscription that inspired this collection. You & Me Kitchen is an independent project and is not affiliated with or endorsed by UNESCO.',
  },
]
