/* Focus 2 (4th review, 8 Dec): EVERYDAY speaking language first, then the topic ones.
   Each week has its own new set: 25 basic phrasal verbs (make, do, get, take, put...), 15 everyday collocations, 12 everyday expressions.
   Item = [phrase, meaning, example, [3 close alternatives]]. Set i belongs to course week i (sets repeat if the course is longer).
   New sets are added together with each week's topic materials. */
'use strict';

const BASIC = {
  pv: [
    [ // week 1
      ['get up', 'to get out of bed in the morning', 'On weekdays I get up at seven, but on Sundays I sleep in.', ['wake up', 'get out of bed', 'rise']],
      ['get on with', 'to have a good relationship with someone', 'I get on really well with my younger sister.', ['get along with', 'be on good terms with', 'be close to']],
      ['get over', 'to recover from an illness or a bad experience', 'It took me a week to get over the flu.', ['recover from', 'bounce back from', 'move on from']],
      ['get by', 'to manage with what you have', 'My Spanish is basic, but I can get by on holiday.', ['manage', 'cope', 'make do']],
      ['take up', 'to start a new hobby or activity', 'I took up swimming last year to stay in shape.', ['start', 'get into', 'begin']],
      ['take after', 'to look or behave like an older relative', 'Everyone says I take after my father.', ['resemble', 'look like', 'be similar to']],
      ['take off', 'to become successful very quickly', 'Her small online shop really took off during the pandemic.', ['succeed', 'boom', 'become popular']],
      ['put off', 'to delay doing something', 'I always put off cleaning my room until the weekend.', ['postpone', 'delay', 'leave until later']],
      ['put up with', 'to accept something annoying without complaining', 'I can\'t put up with noisy neighbors for much longer.', ['tolerate', 'stand', 'live with']],
      ['make up', 'to invent a story or an excuse', 'He made up an excuse about missing the bus.', ['invent', 'come up with', 'fabricate']],
      ['make up for', 'to do something good to balance something bad', 'I bought her lunch to make up for being late.', ['compensate for', 'make amends for', 'offset']],
      ['come across', 'to find or meet something by chance', 'I came across an old photo of my school class.', ['stumble on', 'run into', 'find by chance']],
      ['come up with', 'to think of an idea or a plan', 'We need to come up with a better plan.', ['think of', 'devise', 'dream up']],
      ['go on', 'to continue; or to happen', 'What\'s going on? Why is everyone outside?', ['continue', 'happen', 'take place']],
      ['go through', 'to experience something difficult', 'She went through a hard time after she moved abroad.', ['experience', 'live through', 'endure']],
      ['look forward to', 'to feel happy about something that will happen', 'I\'m really looking forward to the summer break.', ['can\'t wait for', 'be excited about', 'anticipate']],
      ['look after', 'to take care of someone or something', 'My grandmother looked after me when my parents worked.', ['take care of', 'care for', 'mind']],
      ['look up', 'to search for information', 'If I don\'t know a word, I look it up on my phone.', ['search for', 'check', 'find']],
      ['find out', 'to discover a fact', 'I found out about the course from a friend.', ['discover', 'learn', 'hear about']],
      ['turn out', 'to end in a particular way', 'The trip turned out to be the best week of my year.', ['prove to be', 'end up', 'work out']],
      ['work out', 'to exercise; or to find an answer', 'I work out three times a week at the gym.', ['exercise', 'train', 'figure out']],
      ['give up', 'to stop doing something', 'I gave up social media for a month and felt calmer.', ['quit', 'stop', 'abandon']],
      ['carry on', 'to continue doing something', 'Even after it started raining, we carried on playing.', ['keep going', 'continue', 'go on']],
      ['set up', 'to start a business or an organization', 'My uncle set up a small café in the city center.', ['start', 'establish', 'launch']],
      ['figure out', 'to understand or solve something', 'It took me ages to figure out the new app.', ['work out', 'make sense of', 'solve']]
    ],
    [ // week 2
      ['get along', 'to have a friendly relationship', 'My roommates and I get along really well.', ['get on', 'be on good terms', 'see eye to eye']],
      ['get around to', 'to finally do something you planned', 'I never get around to reading the books I buy.', ['find time for', 'manage to do', 'get to']],
      ['get through', 'to manage to finish or survive something hard', 'Coffee helps me get through long exam days.', ['survive', 'cope with', 'make it through']],
      ['take on', 'to accept work or responsibility', 'I took on too many projects this semester.', ['accept', 'undertake', 'agree to do']],
      ['take over', 'to take control of something', 'When my dad retired, my brother took over the family business.', ['take control of', 'assume', 'run']],
      ['bring up', 'to raise a child; or to mention a topic', 'I was brought up by my grandparents in a small town.', ['raise', 'mention', 'raise a topic']],
      ['come up', 'to be mentioned; or to happen unexpectedly', 'Something came up at work, so I had to cancel.', ['arise', 'crop up', 'happen']],
      ['come down with', 'to start to have an illness', 'I came down with a cold right before my exam.', ['catch', 'fall ill with', 'get']],
      ['go over', 'to check or review something carefully', 'I always go over my notes the night before a test.', ['review', 'check', 'look over']],
      ['look into', 'to examine or investigate something', 'The school promised to look into the problem.', ['investigate', 'examine', 'check out']],
      ['look up to', 'to admire and respect someone', 'I\'ve always looked up to my older cousin.', ['admire', 'respect', 'think highly of']],
      ['run into', 'to meet someone by chance', 'I ran into my old teacher at the supermarket.', ['bump into', 'come across', 'meet by chance']],
      ['keep up with', 'to stay at the same level or speed', 'It\'s hard to keep up with all the new technology.', ['stay up to date with', 'keep pace with', 'follow']],
      ['cut back on', 'to use or do less of something', 'I\'m trying to cut back on coffee.', ['reduce', 'cut down on', 'limit']],
      ['end up', 'to finally be in a place or situation you didn\'t plan', 'We got lost and ended up in a tiny village.', ['finish up', 'wind up', 'land up']],
      ['point out', 'to tell someone a fact they didn\'t notice', 'My teacher pointed out a few mistakes in my essay.', ['mention', 'note', 'draw attention to']],
      ['sort out', 'to solve a problem or organize something', 'I need to sort out my visa before I travel.', ['fix', 'deal with', 'resolve']],
      ['pick up', 'to learn something without studying it', 'I picked up some Turkish from TV series.', ['learn', 'acquire', 'get the hang of']],
      ['catch up', 'to reach the same level as others; or to meet and talk', 'Let\'s meet for coffee and catch up.', ['get up to date', 'reconnect', 'make up lost ground']],
      ['hang out', 'to spend free time somewhere or with someone', 'On Fridays we usually hang out at the mall.', ['spend time', 'chill', 'socialize']],
      ['fall behind', 'to fail to keep up with others or a plan', 'I fell behind with my reading when I was sick.', ['lag behind', 'get behind', 'drop back']],
      ['turn down', 'to refuse an offer', 'She turned down a job in another city.', ['refuse', 'decline', 'reject']],
      ['show up', 'to arrive, often late or unexpectedly', 'He showed up an hour late to the party.', ['turn up', 'arrive', 'appear']],
      ['think over', 'to consider something carefully', 'Give me a day to think it over.', ['consider', 'reflect on', 'mull over']],
      ['stand out', 'to be easy to notice; to be better than others', 'Her answers always stand out in class.', ['be noticeable', 'shine', 'be outstanding']]
    ]
  ],
  col: [
    [ // week 1
      ['make a decision', 'to decide', 'I made the decision to study abroad when I was seventeen.', ['decide', 'come to a decision', 'make up your mind']],
      ['make progress', 'to improve or move forward', 'I\'ve made real progress with my speaking this month.', ['improve', 'move forward', 'get better']],
      ['make an effort', 'to try hard', 'I make an effort to read in English every day.', ['try hard', 'do my best', 'put in effort']],
      ['make a mistake', 'to do something wrong', 'Everyone makes mistakes when they learn a language.', ['get something wrong', 'slip up', 'err']],
      ['do my best', 'to try as hard as I can', 'I can\'t promise a 7, but I\'ll do my best.', ['try my hardest', 'give it my all', 'make every effort']],
      ['do some exercise', 'to be physically active', 'I try to do some exercise before work.', ['work out', 'keep fit', 'be active']],
      ['do research', 'to study a subject to find facts', 'I did some research before buying my laptop.', ['look into', 'investigate', 'study']],
      ['have a good time', 'to enjoy yourself', 'We had a really good time at the wedding.', ['enjoy yourself', 'have fun', 'have a blast']],
      ['have a look', 'to look at something quickly', 'Can I have a look at your notes?', ['take a look', 'glance at', 'check']],
      ['take a break', 'to stop for a short rest', 'I take a short break every hour when I study.', ['have a rest', 'pause', 'take five']],
      ['take part in', 'to join an activity', 'I took part in a debate competition at school.', ['participate in', 'join in', 'be involved in']],
      ['pay attention', 'to watch, listen or think carefully', 'Pay attention to the question words in Part 1.', ['focus on', 'concentrate on', 'listen carefully']],
      ['spend time', 'to use time doing something', 'I spend a lot of time on my phone in the evening.', ['pass time', 'use time', 'devote time']],
      ['save time', 'to need less time for something', 'Cooking in big batches saves me a lot of time.', ['cut time', 'speed things up', 'be quicker']],
      ['keep in touch', 'to stay in contact', 'I keep in touch with my school friends online.', ['stay in contact', 'stay in touch', 'keep up with']]
    ],
    [ // week 2
      ['make sense', 'to be clear or reasonable', 'His advice makes a lot of sense to me.', ['be logical', 'be reasonable', 'add up']],
      ['make money', 'to earn money', 'Many students make money by tutoring.', ['earn money', 'make a living', 'bring in money']],
      ['make friends', 'to start friendships', 'It\'s easy to make friends at university.', ['befriend people', 'get to know people', 'form friendships']],
      ['do someone a favor', 'to help someone', 'Could you do me a favor and close the window?', ['help someone out', 'give someone a hand', 'oblige']],
      ['do damage', 'to cause harm', 'Too much sugar can do real damage to your teeth.', ['cause harm', 'hurt', 'harm']],
      ['have an impact on', 'to affect something', 'Social media has a huge impact on teenagers.', ['affect', 'influence', 'shape']],
      ['have a chat', 'to talk in a friendly, relaxed way', 'We had a quick chat after class.', ['talk', 'chat', 'catch up']],
      ['take a risk', 'to do something that might go wrong', 'Starting a business means taking a risk.', ['take a chance', 'gamble', 'stick your neck out']],
      ['take advantage of', 'to use a good chance', 'I take advantage of the free classes at my library.', ['make the most of', 'use', 'benefit from']],
      ['catch a cold', 'to become ill with a cold', 'I catch a cold every winter.', ['come down with a cold', 'get a cold', 'pick up a cold']],
      ['break a habit', 'to stop doing something you do often', 'It took me months to break the habit of biting my nails.', ['kick a habit', 'quit', 'give up']],
      ['keep a promise', 'to do what you said you would', 'He always keeps his promises.', ['keep your word', 'stick to your word', 'honor a promise']],
      ['lose touch', 'to stop being in contact', 'I lost touch with most of my school friends.', ['drift apart', 'lose contact', 'fall out of touch']],
      ['run a business', 'to manage a company', 'My aunt runs a small business from home.', ['manage a business', 'operate a company', 'own a firm']],
      ['reach an agreement', 'to agree after discussion', 'After an hour, we finally reached an agreement.', ['come to an agreement', 'agree', 'strike a deal']]
    ]
  ],
  ex: [
    [ // week 1
      ['to be honest', 'used before saying what you really think', 'To be honest, I\'m not a big fan of fast food.', ['honestly', 'frankly', 'to tell the truth']],
      ['if I\'m not mistaken', 'used when you think something is true but are not sure', 'If I\'m not mistaken, the museum opened in 2010.', ['if I remember right', 'I believe', 'unless I\'m wrong']],
      ['it depends', 'used when the answer changes in different situations', 'It depends on the weather, but I usually walk.', ['it varies', 'that depends', 'it\'s hard to say']],
      ['as far as I know', 'used when you think something is true, from what you know', 'As far as I know, the shop is open on Sundays.', ['to my knowledge', 'from what I know', 'I think']],
      ['I\'d say', 'a soft way to give your opinion', 'I\'d say I eat out about twice a week.', ['I think', 'I guess', 'probably']],
      ['off the top of my head', 'without time to think or check', 'Off the top of my head, I\'d say about fifty people came.', ['roughly', 'at a guess', 'without checking']],
      ['to some extent', 'partly, not completely', 'I agree with that to some extent.', ['partly', 'up to a point', 'in some ways']],
      ['on the whole', 'in general', 'On the whole, people in my city are very friendly.', ['generally', 'overall', 'all things considered']],
      ['at the end of the day', 'when everything is considered', 'At the end of the day, health matters more than money.', ['ultimately', 'in the end', 'when all is said and done']],
      ['in the long run', 'over a long period of time', 'Learning to cook saves money in the long run.', ['eventually', 'over time', 'in the long term']],
      ['the thing is', 'used to explain a problem or the main point', 'I\'d love to come. The thing is, I have an exam the next day.', ['the problem is', 'the point is', 'actually']],
      ['more often than not', 'usually', 'More often than not, I study in the evening.', ['usually', 'most of the time', 'as a rule']]
    ],
    [ // week 2
      ['believe it or not', 'used before saying something surprising', 'Believe it or not, I\'ve never been to the sea.', ['surprisingly', 'strange as it seems', 'funnily enough']],
      ['by and large', 'mostly; in general', 'By and large, the course has been really useful.', ['mostly', 'generally', 'on the whole']],
      ['now that I think about it', 'used when you realize something while speaking', 'Now that I think about it, I haven\'t read a book in months.', ['come to think of it', 'actually', 'on second thought']],
      ['it goes without saying', 'it is obvious', 'It goes without saying that sleep is important before an exam.', ['obviously', 'needless to say', 'of course']],
      ['from my point of view', 'in my opinion', 'From my point of view, public transport should be free.', ['in my opinion', 'personally', 'as I see it']],
      ['to be fair', 'used to add a point that makes a criticism less strong', 'The food was slow, but to be fair, the café was very busy.', ['in fairness', 'admittedly', 'having said that']],
      ['all in all', 'considering everything', 'All in all, it was a great trip.', ['overall', 'on balance', 'all things considered']],
      ['as a matter of fact', 'used to add something true and surprising', 'As a matter of fact, I used to live near that school.', ['actually', 'in fact', 'in reality']],
      ['on the other hand', 'used to give a different side of an idea', 'Cities are exciting. On the other hand, they can be very stressful.', ['however', 'then again', 'by contrast']],
      ['not to mention', 'and also (adds a strong extra point)', 'Living alone is expensive, not to mention lonely.', ['let alone', 'as well as', 'plus']],
      ['every now and then', 'sometimes, not often', 'Every now and then, I treat myself to a pizza.', ['from time to time', 'occasionally', 'once in a while']],
      ['when it comes to', 'used to introduce a subject', 'When it comes to sports, I prefer playing to watching.', ['as for', 'regarding', 'in terms of']]
    ]
  ]
};
function basicOf(kind, n) { const sets = BASIC[kind] || []; if (!sets.length || n < 0) return []; return sets[n % sets.length]; }
