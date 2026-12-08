'use strict';

const TOPICS = [
  { id: 'food', name: 'Food & diet', icon: 'food', color: 'c-org', subs: ['Eating habits and diet', 'Fast food and ultra-processed food', 'Obesity and public health', 'Food waste', 'Food security and farming', 'Traditional cuisine', 'Vegetarianism and plant-based eating', 'Cooking and eating out'] },
  { id: 'sport', name: 'Sport & leisure', icon: 'sport', color: 'c-grn', subs: ['Sport and physical health', 'Professional athletes and pay', 'Sport in schools', 'Team vs individual sport', 'Hosting big events (Olympics, World Cup)', 'Free time and hobbies', 'Spectator sport vs playing'] },
  { id: 'travel', name: 'Travel & tourism', icon: 'plane', color: 'c-blu', subs: ['Benefits of tourism', 'Overtourism and local communities', 'Environmental impact of flying', 'Cultural exchange', 'Package holidays vs independent travel', 'Heritage sites and preservation', 'Travelling for work or study'] },
  { id: 'family', name: 'Family & relationships', icon: 'home', color: 'c-pnk', subs: ['Parenting styles', 'Generation gap', 'Working parents and childcare', 'Elderly care', 'Marriage and divorce', 'Friendship', 'Siblings and family size', 'Living with parents'] },
  { id: 'education', name: 'Education', icon: 'cap', color: 'c-ind', subs: ['University: who should go and who should pay', 'Online vs classroom learning', 'Curriculum and exams', 'Teachers and discipline', 'Studying abroad', 'Vocational training', 'Early childhood education', 'Lifelong learning'] },
  { id: 'work', name: 'Work & careers', icon: 'briefcase', color: 'c-brn', subs: ['Work-life balance', 'Remote and flexible work', 'Unemployment and job security', 'Job satisfaction vs high salary', 'Automation and the future of jobs', 'Gender equality at work', 'Starting a business', 'Retirement age'] },
  { id: 'culture', name: 'Culture, art & tradition', icon: 'palette', color: 'c-pur', subs: ['Preserving traditions', 'Funding for the arts', 'Museums and heritage', 'Cultural identity and global culture', 'Music, film and literature', 'Festivals and customs', 'Public art'] },
  { id: 'health', name: 'Health & mental health', icon: 'heart', color: 'c-red', subs: ['Healthcare funding and access', 'Prevention vs treatment', 'Mental health and stigma', 'Stress and modern life', 'Ageing population', 'Sleep, exercise and lifestyle', 'Alternative medicine', 'Health information online'] },
  { id: 'cities', name: 'Cities, housing & transport', icon: 'city', color: 'c-tea', subs: ['Urbanisation and rural decline', 'Traffic and congestion', 'Public transport vs private cars', 'Housing affordability', 'Green spaces and urban planning', 'Pollution in big cities', 'Living in the countryside vs the city'] },
  { id: 'media', name: 'Media & advertising', icon: 'megaphone', color: 'c-yel', subs: ['Social media and society', 'Fake news and misinformation', 'Advertising and children', 'Celebrity culture', 'Traditional vs online news', 'Press freedom', 'Influence of TV and streaming'] },
  { id: 'language', name: 'Language & communication', icon: 'chat', color: 'c-mnt', subs: ['Learning foreign languages', 'Disappearing languages', 'English as a global language', 'Face-to-face vs digital communication', 'Body language', 'Bilingual education', 'Slang and changing language'] },
  { id: 'tech', name: 'Technology & AI', icon: 'cpu', color: 'c-gry', subs: ['Artificial intelligence and jobs', 'Technology in the classroom', 'Privacy and data', 'Screen time and addiction', 'Robots and automation', 'Technology and the elderly', 'Smartphones and relationships', 'Cybersecurity'] },
  { id: 'environment', name: 'Environment & climate', icon: 'leaf', color: 'c-grn', subs: ['Climate change and who is responsible', 'Individual vs government action', 'Renewable energy', 'Plastic and waste', 'Biodiversity and endangered species', 'Deforestation', 'Air and water pollution', 'Environmental taxes'] },
  { id: 'money', name: 'Money & consumerism', icon: 'coin', color: 'c-org', subs: ['Consumerism and materialism', 'Wealth gap and inequality', 'Saving vs spending', 'Advertising and impulse buying', 'Money and happiness', 'Pay for different jobs', 'Online shopping vs shops', 'Charity and foreign aid'] },
  { id: 'global', name: 'Globalisation & immigration', icon: 'globe', color: 'c-blu', subs: ['Benefits and costs of immigration', 'Brain drain', 'Multinational companies', 'Loss of local culture', 'Integration of immigrants', 'Global trade and local business', 'Refugees', 'Migrant workers'] },
  { id: 'crime', name: 'Crime & justice', icon: 'scale', color: 'c-red', subs: ['Juvenile delinquency', 'Prison vs rehabilitation', 'Policing and surveillance', 'Cybercrime', 'Punishment and deterrence', 'White-collar crime', 'Community service', 'Causes of crime'] },
  { id: 'science', name: 'Science & space', icon: 'atom', color: 'c-ind', subs: ['Space exploration and its cost', 'Funding for scientific research', 'Genetic engineering', 'Animal testing', 'Scientific progress and ethics', 'Science education', 'Medical breakthroughs'] },
  { id: 'gov', name: 'Government & society', icon: 'landmark', color: 'c-pur', subs: ['Role of government vs individuals', 'Taxation and public spending', 'Voting and civic duty', 'Social inequality', 'Censorship and free speech', 'Public services', 'Banning harmful products', 'Crime of corruption and trust in institutions'] }
];

const CONTENT = {
  food: {
    subs: ['Eating habits and diet', 'Fast food and ultra-processed food', 'Obesity and public health', 'Food waste', 'Food security and farming', 'Traditional cuisine', 'Vegetarianism and plant-based eating', 'Cooking and eating out'],

    articles: [
      {
        id: 'a1', src: 'The Conversation',
        title: 'The rise of ultra-processed foods, and why they\'re really bad for our health',
        min: 7,
        url: 'https://theconversation.com/the-rise-of-ultra-processed-foods-and-why-theyre-really-bad-for-our-health-140537',
        sub: 'Fast food and ultra-processed food',
        why: 'It gives you the exact language of public-health arguments (additives, convenience, chronic disease) that you can reuse in Task 2 and Part 3.',
        sum: [
          'Ultra-processed products are factory-made mixes of cheap ingredients and additives, and they now make up a large share of what many people eat.',
          'They are designed to be tasty, cheap and long-lasting, so they are easy to overeat and hard to resist.',
          'Research links a diet heavy in these products to weight gain and long-term illness.',
          'The author suggests that cooking from basic ingredients and clearer labelling would help people eat better.'
        ]
      },
      {
        id: 'a2', src: 'The Conversation',
        title: 'Food security: we throw away a third of the food we grow – here\'s what to do about waste',
        min: 6,
        url: 'https://theconversation.com/food-security-we-throw-away-a-third-of-the-food-we-grow-heres-what-to-do-about-waste-64854',
        sub: 'Food waste',
        why: 'A clear problem-and-solution text, so it models the structure of a strong Task 2 paragraph.',
        sum: [
          'About one third of the food produced for people is lost or thrown away before anyone eats it.',
          'Waste happens at every stage, from the farm and storage to shops and home kitchens.',
          'Cutting it would ease pressure on land and water, and help feed a growing population.',
          'The article points to better storage, smarter shopping habits and changes in how food is sold.'
        ]
      },
      {
        id: 'a3', src: 'National Geographic',
        title: 'People waste more food than they think',
        min: 5,
        url: 'https://www.nationalgeographic.com/environment/article/people-waste-more-food-than-they-think-psychology',
        sub: 'Food waste',
        why: 'It is about behaviour and psychology, which gives you fresh angles for Part 3 answers on why people waste food.',
        sum: [
          'Most people believe they waste little, yet studies show household waste is larger than they guess.',
          'Habits such as buying too much, ignoring dates and cooking oversized portions drive the problem.',
          'Because people underestimate it, they feel little urge to change.',
          'Making waste visible, for example by tracking it, can change behaviour.'
        ]
      },
      {
        id: 'a4', src: 'UC Davis',
        title: 'Why is one-third of our food wasted worldwide?',
        min: 5,
        url: 'https://www.ucdavis.edu/food/news/why-is-one-third-of-food-wasted-worldwide',
        sub: 'Food security and farming',
        why: 'It is written by researchers, so you pick up precise, formal wording about supply chains and global food systems.',
        sum: [
          'The text asks why such a large share of the world\'s food never reaches a plate.',
          'Causes include problems in farming and transport, strict appearance standards and the habits of consumers.',
          'The reasons differ between rich and poor countries, so the fixes cannot be the same everywhere.',
          'The wider point is that waste is a systems problem, not just a question of personal choice.'
        ]
      }
    ],

    wiki: [
      { id: 'w1', title: 'Food waste', page: 'Food_waste', sub: 'Food waste' },
      { id: 'w2', title: 'Ultra-processed food', page: 'Ultra-processed_food', sub: 'Fast food and ultra-processed food' },
      { id: 'w3', title: 'Fast food', page: 'Fast_food', sub: 'Fast food and ultra-processed food' },
      { id: 'w4', title: 'Obesity', page: 'Obesity', sub: 'Obesity and public health' },
      { id: 'w5', title: 'Food security', page: 'Food_security', sub: 'Food security and farming' }
    ],

    words: [
      { sub: 'Eating habits and diet', items: [
        ['staple', 'a basic food that people eat regularly and in large amounts', 'Bread is the staple of the Uzbek table, and no meal feels complete without a round of non.'],
        ['nutrient-dense', 'containing a lot of vitamins and minerals for its calories', 'Nuts, eggs and leafy greens are nutrient-dense, so a small portion goes a long way.'],
        ['balanced diet', 'a mix of foods that gives the body everything it needs', 'Most nutritionists agree that a balanced diet beats any fashionable detox.'],
        ['sedentary lifestyle', 'a way of living with very little physical movement', 'A sedentary lifestyle combined with late-night snacking is a recipe for weight gain.'],
        ['dietary habits', 'the usual way a person or group eats', 'Dietary habits formed in childhood are surprisingly hard to change in adulthood.'],
        ['moderation', 'avoiding extremes; eating or drinking in sensible amounts', 'A slice of cake is fine in moderation; the trouble starts when it becomes a daily habit.']
      ]},
      { sub: 'Fast food and ultra-processed food', items: [
        ['processed', 'changed from its natural state in a factory, often with additives', 'Most of the snacks in the average school canteen are heavily processed.'],
        ['additive', 'a substance added to food to improve taste, colour or shelf life', 'Many cheap sauces contain additives that most shoppers cannot even pronounce.'],
        ['shelf life', 'how long a food stays safe and fresh to eat', 'Ultra-processed products have a long shelf life, which is great for shops but not for our health.'],
        ['convenience food', 'ready-made food that needs little or no preparation', 'Busy parents often rely on convenience food because cooking from scratch takes time they simply do not have.'],
        ['empty calories', 'calories with almost no nutritional value', 'Fizzy drinks are basically empty calories: lots of sugar and nothing else.'],
        ['calorie-laden', 'containing a very high number of calories', 'The calorie-laden combos on offer at fast-food chains tempt customers to order more than they need.'],
        ['junk food', 'cheap, tasty food that is high in fat, salt or sugar and low in nutrition', 'Banning junk food adverts before 9 p.m. is one way to protect children.']
      ]},
      { sub: 'Obesity and public health', items: [
        ['obesity epidemic', 'the rapid, widespread rise in dangerously high body weight', 'Many experts blame the obesity epidemic on cheap, sugary food and long hours at a desk.'],
        ['portion size', 'the amount of food served or eaten at one time', 'Portion sizes in restaurants have crept up so gradually that we no longer notice them.'],
        ['diet-related disease', 'an illness caused or made worse by what a person eats', 'Diabetes is now one of the most costly diet-related diseases for health systems.'],
        ['malnutrition', 'poor health caused by a lack of proper nutrients, or too many of the wrong ones', 'Malnutrition is not only about hunger; a child can be overweight and still undernourished.']
      ]},
      { sub: 'Food waste', items: [
        ['perishable', '(of food) likely to go bad quickly', 'Perishable items like berries and fresh herbs are the first things to end up in the bin.'],
        ['surplus', 'an amount left over after needs are met', 'Some supermarkets now donate surplus bread to charities instead of throwing it out.'],
        ['landfill', 'a site where rubbish is buried in the ground', 'Food that rots in landfill releases methane, a powerful greenhouse gas.'],
        ['best-before date', 'a date after which food may lose quality but is often still safe', 'Many people bin yoghurt on its best-before date, even though it is usually fine for days.']
      ]},
      { sub: 'Food security and farming', items: [
        ['food insecurity', 'not having reliable access to enough affordable, nutritious food', 'Rising prices have pushed food insecurity into households that never worried about it before.'],
        ['smallholder', 'a farmer who works a small piece of land, often for the family', 'Smallholders in the region produce most of the fruit sold at the local bazaar.'],
        ['crop yield', 'the amount of a crop produced from a given area of land', 'Drought can slash crop yields in a single season.'],
        ['subsidy', 'money given by the government to keep a price low or support an industry', 'Wheat subsidies keep bread cheap, but they can distort the whole farming sector.']
      ]},
      { sub: 'Traditional cuisine', items: [
        ['authentic', 'genuine and true to its origins', 'Tourists queue for authentic plov cooked in a huge kazan over an open fire.'],
        ['home-cooked', 'made at home rather than bought ready-made', 'Nothing beats a home-cooked meal after a long day, especially when the whole family is around the table.']
      ]},
      { sub: 'Vegetarianism and plant-based eating', items: [
        ['plant-based', 'made mainly or entirely from plants', 'Plant-based burgers are no longer a niche product; you can find them in most big supermarkets.'],
        ['flexitarian', 'a person who mostly eats vegetarian food but occasionally eats meat', 'I would call myself a flexitarian: meat once or twice a week, vegetables the rest of the time.']
      ]}
    ],

    colS: [
      ['grab a bite', 'to eat something quickly, without making a big meal of it', 'Do you want to grab a bite before the cinema?'],
      ['have a sweet tooth', 'to love sugary foods', 'I have a terrible sweet tooth; I can never say no to baklava.'],
      ['eat on the go', 'to eat while rushing somewhere', 'Most people in my office eat on the go because lunch breaks are so short.'],
      ['cook from scratch', 'to make a meal using basic ingredients rather than ready-made products', 'My mum always cooks from scratch; I have never seen her use a packet mix.'],
      ['skip a meal', 'to miss a meal on purpose or because you are too busy', 'I skip breakfast almost every day, which I know is not ideal.'],
      ['a hearty meal', 'a large, filling and satisfying meal', 'After the hike we sat down to a hearty meal of soup and fresh bread.'],
      ['a mouth-watering smell', 'a smell that makes you hungry', 'A mouth-watering smell of grilled meat drifted from the market stalls.'],
      ['pick at your food', 'to eat only a little because you are not hungry or not interested', 'He just picked at his food all evening, so I knew something was wrong.'],
      ['pile your plate high', 'to take a very large amount of food', 'At weddings, guests pile their plates high and then feel too full to move.'],
      ['stuff yourself', 'to eat so much that you feel uncomfortably full', 'We stuffed ourselves at the buffet and could barely walk home.'],
      ['go for seconds', 'to take a second serving', 'The soup was so good that everyone went for seconds.'],
      ['snack between meals', 'to eat small amounts of food outside normal meal times', 'I try not to snack between meals, but there is always something sweet on my desk.'],
      ['a picky eater', 'someone who dislikes many foods and is hard to feed', 'My little brother is such a picky eater that he will only eat plain rice and chicken.'],
      ['dig in', 'to start eating enthusiastically', 'The plov arrived, and we all dug in without saying a word.'],
      ['on the menu', 'available to order at a restaurant', 'Is there anything vegetarian on the menu?'],
      ['a bit of a foodie', 'a person who is passionate about trying good food', 'I am a bit of a foodie, so I plan my trips around where to eat.'],
      ['eat out', 'to have a meal at a restaurant or cafe', 'We eat out maybe once a week, usually at the weekend.'],
      ['no appetite', 'not feeling hungry', 'I had no appetite all day because of the heat.']
    ],

    colW: [
      ['curb obesity rates', 'to limit or reduce the number of people who are obese', 'Taxing sugary drinks is one way governments try to curb obesity rates.'],
      ['impose a sugar tax', 'to make a tax on sugary products compulsory', 'Several countries have imposed a sugar tax and seen sales of soft drinks fall.'],
      ['dietary habits', 'the usual pattern of eating', 'Changing dietary habits requires more than information; it requires affordable alternatives.'],
      ['food insecurity', 'lack of reliable access to enough nutritious food', 'Food insecurity remains a pressing concern even in countries with high national incomes.'],
      ['pose a serious health risk', 'to be a real danger to health', 'A diet high in salt and sugar poses a serious health risk to young people.'],
      ['place a strain on the healthcare system', 'to put heavy pressure on hospitals and services', 'Diet-related illness places a considerable strain on the healthcare system.'],
      ['promote healthy eating', 'to encourage people to eat well', 'Schools have a key role in promoting healthy eating from an early age.'],
      ['raise public awareness', 'to make more people understand an issue', 'Campaigns can raise public awareness of the hidden sugar in everyday products.'],
      ['a growing reliance on', 'an increasing dependence on', 'There is a growing reliance on takeaways among young urban professionals.'],
      ['the rising cost of living', 'the steady increase in the price of everyday goods', 'The rising cost of living has pushed many families towards cheaper, less healthy food.'],
      ['reduce food waste', 'to produce less food that is thrown away', 'Retailers could reduce food waste by selling imperfect fruit and vegetables at a discount.'],
      ['ensure access to', 'to make sure people can get something', 'Governments must ensure access to affordable, fresh produce in poorer areas.'],
      ['tackle childhood obesity', 'to deal seriously with overweight children', 'Banning junk-food advertising is a bold step to tackle childhood obesity.'],
      ['a nutritionally balanced meal', 'a meal with the right mix of nutrients', 'Many school canteens struggle to provide a nutritionally balanced meal on a tight budget.'],
      ['the erosion of traditional cuisine', 'the gradual loss of local food traditions', 'Critics warn of the erosion of traditional cuisine as global chains expand.'],
      ['a lifestyle-related disease', 'an illness caused by how a person lives and eats', 'Type 2 diabetes is the classic lifestyle-related disease of our time.'],
      ['fall into the trap of', 'to make a common mistake without realising', 'Consumers often fall into the trap of believing that a product labelled low-fat is healthy.'],
      ['place restrictions on', 'to limit or control', 'Some governments have placed restrictions on the advertising of junk food to children.']
    ],

    phrasal: [
      ['cut down on', 'to eat or drink less of something', 'The doctor told him to cut down on salt and fried food.'],
      ['eat out', 'to have a meal in a restaurant', 'Young people in Tashkent eat out far more than their parents ever did.'],
      ['wolf down', 'to eat very fast and greedily', 'He wolfed down his lunch and ran back to the meeting.'],
      ['load up on', 'to take or eat a lot of something', 'Before the long drive we loaded up on fruit and nuts.'],
      ['fill up', 'to eat until you are full', 'Soup and bread will fill you up for very little money.'],
      ['cut out', 'to stop eating something completely', 'She cut out sugar for a month and said she had never felt better.'],
      ['pig out', 'to eat far too much (informal)', 'We pigged out on pizza after the exam.'],
      ['whip up', 'to make a meal quickly', 'Give me ten minutes and I can whip up a decent pasta.'],
      ['take away', 'to buy food at a restaurant and eat it elsewhere', 'Shall we take it away and eat in the park?'],
      ['live on', 'to eat only or mostly a certain food', 'When I was a student, I lived on instant noodles.'],
      ['give up', 'to stop doing or eating something', 'Giving up fizzy drinks was harder than I expected.'],
      ['dish out', 'to serve food to people', 'Grandma dished out the plov with a huge spoon.'],
      ['put on', 'to gain weight', 'I always put on a few kilos over the holidays.'],
      ['tuck in', 'to start eating with pleasure (informal)', 'Dinner is ready, so tuck in before it gets cold.'],
      ['heat up', 'to make cooked food warm again', 'I usually heat up the leftovers from last night for lunch.'],
      ['go off', 'to become bad and not safe to eat', 'The milk went off because I left it out of the fridge.'],
      ['stock up on', 'to buy a lot of something to keep at home', 'Before the holidays, families stock up on rice, oil and sugar.'],
      ['chop up', 'to cut food into small pieces', 'Chop up the onions and fry them until golden.']
    ],

    expr: [
      ['comfort food', 'food that makes you feel better, often connected to childhood', 'After a bad day, my comfort food is a bowl of my mum\'s soup.'],
      ['eat like a horse', 'to eat a very large amount', 'He is thin as a rake, but he eats like a horse.'],
      ['a balanced diet', 'eating a healthy mix of foods', 'You do not need supplements if you have a balanced diet.'],
      ['you are what you eat', 'your health and body are shaped by the food you eat', 'People say you are what you eat, and my skin certainly agrees.'],
      ['a piece of cake', 'something very easy', 'The speaking test was a piece of cake once I got over my nerves.'],
      ['bring home the bacon', 'to earn the money that supports a family', 'She brings home the bacon while her husband looks after the kids.'],
      ['the proof of the pudding is in the eating', 'you can only judge something by trying it', 'The new menu looks good on paper, but the proof of the pudding is in the eating.'],
      ['too many cooks spoil the broth', 'too many people working on something spoils it', 'With six relatives helping in the kitchen, it was a case of too many cooks.'],
      ['have bigger fish to fry', 'to have more important things to do', 'The minister said the issue was minor and that they had bigger fish to fry.'],
      ['a bitter pill to swallow', 'something unpleasant that is hard to accept', 'Losing the final on a penalty was a bitter pill to swallow.'],
      ['the icing on the cake', 'a nice extra on top of something already good', 'The free dessert was the icing on the cake.'],
      ['spill the beans', 'to reveal a secret', 'Come on, spill the beans: who is coming to the party?']
    ],

    videos: [
      { id: 'v1', src: 'TED', title: 'Jamie Oliver: Teach every child about food', url: 'https://www.ted.com/talks/jamie_oliver_teach_every_child_about_food', min: 21, task: 'Note 5 phrases he uses to make a serious point sound passionate and personal, then use two of them in your own speaking answer.' },
      { id: 'v2', src: 'TED', title: 'Mark Bittman: What\'s wrong with what we eat', url: 'https://www.ted.com/talks/mark_bittman_what_s_wrong_with_what_we_eat', min: 20, task: 'Write down 6 collocations about diet and industry, and notice how he builds an argument in three steps.' },
      { id: 'v3', src: 'TED', title: 'Tristram Stuart: The global food waste scandal', url: 'https://www.ted.com/talks/tristram_stuart_the_global_food_waste_scandal', min: 14, task: 'Catch 4 numbers or statistics he uses and the exact verbs he uses to introduce them (for example, it is estimated that).' },
      { id: 'v4', src: 'TED', title: 'Graham Hill: Why I\'m a weekday vegetarian', url: 'https://www.ted.com/talks/graham_hill_why_i_m_a_weekday_vegetarian', min: 4, task: 'Listen for how he softens a strong opinion with humour, and note 3 natural expressions you could steal for Part 3.' },
      { id: 'v5', src: 'BBC 6 Minute English', title: 'Should we eat ultra-processed food? (30 Apr 2026)', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english_2026/ep-260430', min: 6, task: 'Note 5 natural collocations about eating habits, then read the transcript and check your guesses.' },
      { id: 'v6', src: 'BBC 6 Minute English', title: 'Are plant-based substitutes healthier than meat? (26 Jun 2025)', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english_2025/ep-250626', min: 6, task: 'Write down how the speakers agree, disagree and hedge (for example, it depends on...), and reuse 3 of those phrases.' }
    ],

    wt2: [
      { q: 'In many countries, traditional foods are being replaced by fast food. This has a negative impact on…', full: false, src: 'CDI_Report · exam 4 Nov', url: 'https://t.me/CDI_Report/2506', sample: null },
      { q: 'Some people say that to prevent illness and disease, governments should focus more on reducing environmental pollution…', full: false, src: 'CDI_Report · exam 27 Nov, IDP Namangan', url: 'https://t.me/CDI_Report/2575', sample: null },
      { q: 'Some people think that governments should ban unhealthy food, such as sugary drinks and fast food, to improve public health. Others believe people should be free to choose what they eat. Discuss both views and give your own opinion.', full: true, src: 'Practice question (Focus)', url: null, sample: null },
      { q: 'Food waste is a serious global problem. What are the main causes of food waste, and what can individuals and governments do to reduce it?', full: true, src: 'Practice question (Focus)', url: null, sample: null }
    ],

    wt1: [
      { q: 'Growing pineapples and preparing them for consumption or processing', type: 'process', src: 'CDI exam 1 Nov', url: 'https://t.me/CDI_Report/2499' },
      { q: 'Sugar production and consumption in India, 2001–2011', type: 'line graph', src: 'CDI BC Astana 21 Nov', url: 'https://t.me/CDI_Report/2557' },
      { q: 'Banana prices in four countries, 1994–2004', type: 'line graph', src: 'CDI IDP 20 Nov', url: 'https://t.me/CDI_Report/2554' },
      { q: 'Home tasks (cooking, cleaning, pet care, house repair): % of women and men, and time spent', type: 'bar charts', src: 'CDI BC Urgench 22 Nov', url: 'https://t.me/CDI_Report/2565' }
    ],

    sp1: [
      { q: 'Is breakfast important?', src: 'ieltsaidbydilshodbek', url: 'https://t.me/ieltsaidbydilshodbek/8503' },
      { q: 'Do you enjoy cooking? Why, or why not?', src: null, url: null },
      { q: 'How often do you eat out, and where do you usually go?', src: null, url: null },
      { q: 'What is your favourite food, and has it changed over the years?', src: null, url: null },
      { q: 'Do you often snack during the day? What do you usually have?', src: null, url: null },
      { q: 'Do you like eating fruit? Which fruits are popular in your country?', src: null, url: null },
      { q: 'What kind of food did you eat when you were a child?', src: null, url: null }
    ],

    sp2: [
      { q: 'Describe a meal you remember well.', b: ['what the meal was and where you had it', 'who you were with', 'what you ate and drank', 'and explain why you remember it so well'] },
      { q: 'Describe a time you cooked something for other people.', b: ['what you cooked and who it was for', 'why you decided to cook it', 'how you prepared it', 'and explain how it turned out and how you felt'] },
      { q: 'Describe a restaurant you like.', b: ['where it is and what kind of food it serves', 'how often you go there', 'what the atmosphere is like', 'and explain why you like it so much'] }
    ],

    sp3: [
      { q: 'In your country, is food important at parties? Why?', src: 'CDI_Report', url: 'https://t.me/CDI_Report/2546' },
      { q: 'Do you think it is easier or more difficult these days to be healthy?', src: 'ieltsaidbydilshodbek', url: 'https://t.me/ieltsaidbydilshodbek/8500' },
      { q: 'Do you think it is easier in the countryside to stay healthy?', src: 'ieltsaidbydilshodbek', url: 'https://t.me/ieltsaidbydilshodbek/8500' },
      { q: 'Do you think there are some universal recommendations that work for everyone in terms of health?', src: 'ieltsaidbydilshodbek', url: 'https://t.me/ieltsaidbydilshodbek/8500' },
      { q: 'Why do so many people choose fast food over home-cooked meals these days?', src: null, url: null },
      { q: 'What role should the government play in encouraging people to eat more healthily?', src: null, url: null },
      { q: 'Why do you think so much food is wasted in modern societies, and what could be done about it?', src: null, url: null },
      { q: 'How can parents and schools encourage children to eat a healthy diet?', src: null, url: null },
      { q: 'Do you think traditional cuisine will survive in the future, or will global food chains take over?', src: null, url: null },
      { q: 'Some people say that eating no meat is better for people and the planet. Do you agree?', src: null, url: null }
    ],

    ideas: [
      { sub: 'Fast food and ultra-processed food', point: 'Governments should regulate the marketing of junk food to children, because young people cannot judge persuasive advertising critically.', example: 'Several countries restrict adverts for sugary snacks during children\'s TV hours, and some report a fall in sales of the advertised products.' },
      { sub: 'Obesity and public health', point: 'Prevention is cheaper than treatment: spending on nutrition education now reduces the long-term burden of diet-related disease.', example: 'Healthy-lunch programmes in schools teach pupils to cook simple meals, which can lower rates of weight-related illness later in life.' },
      { sub: 'Food waste', point: 'Much household waste comes from habit rather than necessity, so small changes in shopping and storage can have a big effect.', example: 'Families who plan a weekly menu and shop with a list often throw away far less bread, vegetables and leftovers.' },
      { sub: 'Food security and farming', point: 'Supporting small local farmers makes a country less dependent on imports and more resilient when global prices rise.', example: 'In Uzbekistan, fresh fruit and vegetables from local farms fill bazaars at low prices, which cushions households from imported food inflation.' },
      { sub: 'Traditional cuisine', point: 'Traditional dishes carry cultural identity, so their decline in favour of fast food is a loss that goes beyond nutrition.', example: 'Making plov together on weekends or baking non in a tandoor is a way families pass skills and values from grandparents to children.' },
      { sub: 'Vegetarianism and plant-based eating', point: 'Eating less meat is one of the most effective personal steps against climate change, but it is only realistic if plant-based food is affordable and tasty.', example: 'Supermarkets that stock plant-based burgers next to ordinary ones make it easy for casual shoppers to try them without feeling they are making a sacrifice.' }
    ]
  }
};
