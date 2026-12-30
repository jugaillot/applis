/* Anglais — contenu supplémentaire (grammaire, expressions, dialogues). Chargé après extra.js et extra2.js. */
GRAM.push(
{id:'pronoms',emoji:'👤',titre:'Pronoms : I / me, he / him…',niv:'A1',rappel:[
 'Sujet (fait l’action) : <b>I, you, he, she, it, we, they</b>. Complément (après le verbe ou une préposition) : <b>me, you, him, her, it, us, them</b>.',
 'She loves <b>him</b>. · Give <b>me</b> the book. · This is for <b>us</b>.','On ne dit jamais « me am » : le sujet reste <b>I</b>.'],
 qs:[['___ am tired.',['I','Me','My'],0,'Sujet → <b>I</b>.'],['Can you help ___ ?',['I','me','my'],1,'Complément → <b>me</b>.'],['Look at ___ : she is dancing.',['she','her','hers'],1,'Après un verbe (look at) → <b>her</b>.'],
 ['We love the garden. ___ is beautiful.',['It','Him','Them'],0,'Un objet → <b>It</b>.'],['I see ___ every day. They are my neighbours.',['they','them','their'],1,'Complément → <b>them</b>.'],['This present is for ___ , my friend.',['you and I','you and me','I and you'],1,'Après « for » → <b>me</b>.'],
 ['___ are my parents.',['They','Them','Their'],0,'Sujet pluriel → <b>They</b>.'],['Quelle phrase est correcte ?',['Him is my brother.','He is my brother.','Me is my brother.'],1,'Sujet → <b>He</b>.']]},
{id:'questions',emoji:'❓',titre:'Poser une question : do / does / did',niv:'A1',rappel:[
 'Présent : <b>Do</b> you like tea ? · <b>Does</b> she work here ? (après does, le verbe reste sans -s). Passé : <b>Did</b> you see him ?',
 'Avec « be » et les modaux : on inverse. <b>Are</b> you ready ? · <b>Can</b> he swim ?','Mots interrogatifs avant : <b>Where do</b> you live ? · <b>What did</b> she say ?'],
 qs:[['___ you speak English ?',['Do','Does','Are'],0,'you → <b>Do</b>.'],['___ he live in Paris ?',['Do','Does','Is'],1,'he → <b>Does</b>.'],['Does she ___ coffee ?',['likes','like','liking'],1,'Après does : le verbe sans -s → <b>like</b>.'],
 ['___ you go out last night ?',['Do','Did','Are'],1,'« last night » = passé → <b>Did</b>.'],['Where ___ they work ?',['do','are','does'],0,'they → <b>do</b>.'],['What time ___ the film start ?',['do','does','is'],1,'the film (it) → <b>does</b>.'],
 ['___ you tired ?',['Do','Are','Does'],1,'Avec un adjectif, on utilise « be » : <b>Are</b>.'],['Quelle question est correcte ?',['Did you saw him ?','Did you see him ?','Do you saw him ?'],1,'Après did : le verbe sans -ed → <b>Did you see him ?</b>']]},
{id:'possessif',emoji:'🔑',titre:'Possessifs : my, your, ’s',niv:'A1',rappel:[
 'Devant un nom : <b>my, your, his, her, its, our, their</b> — my book, her car.',
 'Seuls (sans nom) : <b>mine, yours, his, hers, ours, theirs</b> — This book is <b>mine</b>.','Le possesseur nommé : <b>’s</b> — Julien<b>’s</b> bike, the children<b>’s</b> room.'],
 qs:[['This is ___ house. (nous)',['our','ours','us'],0,'Devant un nom → <b>our</b>.'],['That bag is ___ . (à moi)',['my','mine','me'],1,'Sans nom → <b>mine</b>.'],['Where is ___ phone ? (à elle)',['her','hers','she'],0,'Devant un nom → <b>her</b>.'],
 ['This is Anna’s book. It is ___ .',['her','hers','she’s'],1,'Sans nom → <b>hers</b>.'],['The dog is wagging ___ tail.',['it’s','its','his'],1,'Possessif de « it » : <b>its</b> (sans apostrophe).'],['These are my parents’ ___ .',['house','houses','house’s'],0,'On dit : my parents’ <b>house</b>.'],
 ['Is this pen ___ ? (à toi)',['your','yours','you’re'],1,'Sans nom → <b>yours</b>.'],['Quelle phrase est correcte ?',['That is a friend of me.','That is a friend of mine.','That is a friend of my.'],1,'<b>a friend of mine</b>.']]},
{id:'imperatif',emoji:'📣',titre:'L’impératif et Let’s',niv:'A1',rappel:[
 'Ordre ou conseil : le verbe seul — <b>Open</b> the door. <b>Be</b> careful.','Négatif : <b>Don’t</b> + verbe — <b>Don’t touch</b> that.',
 'Proposer à plusieurs : <b>Let’s</b> + verbe — <b>Let’s go</b> to the beach !  Poli : <b>Please</b>, sit down.'],
 qs:[['___ the window, please. (ouvre)',['Open','Opening','To open'],0,'L’impératif = le verbe seul : <b>Open</b>.'],['___ late ! (ne sois pas)',['Don’t be','Not be','Be not'],0,'Négatif → <b>Don’t be</b>.'],['___ have a coffee ! (proposition)',['Let’s','Let','Lets'],0,'<b>Let’s</b> + verbe.'],
 ['Don’t ___ so loud !',['talk','talking','to talk'],0,'Après don’t : verbe seul → <b>talk</b>.'],['Let’s ___ to the cinema.',['go','going','to go'],0,'Let’s + verbe → <b>go</b>.'],['___ me your name, please.',['Tell','Telling','Told'],0,'Impératif → <b>Tell</b>.'],
 ['Quelle phrase est correcte ?',['Don’t to run !','Don’t run !','Not run !'],1,'<b>Don’t run !</b>'],['Comment proposer d’aller manger ?',['Let’s eat !','We let eat !','Let eat us !'],0,'<b>Let’s eat !</b>']]},
{id:'pastcont',emoji:'🌀',titre:'Le passé continu (past continuous)',niv:'A2',rappel:[
 '<b>Quand l’utiliser ?</b> • une action <b>en cours à un moment précis du passé</b> (At six, I <b>was cooking</b>) · • le <b>décor</b> d’une histoire (It <b>was raining</b> and people <b>were running</b>) · • une action <b>longue interrompue par une action courte</b> (I <b>was cooking</b> when the phone <b>rang</b>) · • deux actions <b>en même temps</b> avec <b>while</b> (I was reading while he was cooking).',
 'Forme : <b>was / were + verbe en -ing</b>. L’action courte qui interrompt est au <b>prétérit (past simple)</b>, introduite par <b>when</b>.',
 'Négation : wasn’t / weren’t. Question : <b>Were</b> you sleeping ?'],
 qs:[['At eight, I ___ dinner.',['was cooking','cooked','am cooking'],0,'Action en cours à un moment passé → <b>was cooking</b>.'],['They ___ football when it started to rain.',['were playing','played','are playing'],0,'Action en cours, interrompue → <b>were playing</b>.'],['She was reading ___ the phone rang.',['when','while','during'],0,'L’interruption est introduite par <b>when</b>.'],
 ['I ___ TV while he was cooking.',['watched','was watching','watch'],1,'Deux actions en parallèle → <b>was watching</b>.'],['___ you sleeping at midnight ?',['Was','Were','Did'],1,'you → <b>Were</b>.'],['He ___ listening : he was on his phone.',['wasn’t','weren’t','didn’t'],0,'he → <b>wasn’t</b>.'],
 ['While we ___ , someone knocked on the door.',['ate','were eating','eat'],1,'Action longue → <b>were eating</b>.'],['Quelle phrase est correcte ?',['I was seeing a bird.','I saw a bird.','I was saw a bird.'],1,'« see » (voir) se met rarement au continu : <b>I saw a bird</b>.']]},
{id:'frequence',emoji:'📆',titre:'Adverbes de fréquence et de manière',niv:'A2',rappel:[
 'Fréquence : <b>always, usually, often, sometimes, rarely, never</b>. Ils se placent <b>avant le verbe</b> (I <b>often</b> walk) mais <b>après « be »</b> (She is <b>always</b> late).',
 'Manière : adjectif + <b>-ly</b> → slow<b>ly</b>, careful<b>ly</b>. Irréguliers : good → <b>well</b>, fast → <b>fast</b>, hard → <b>hard</b>.','Place : en général après le verbe — He drives <b>carefully</b>.'],
 qs:[['I ___ drink coffee in the evening.',['never','am never','never am'],0,'Avant le verbe → <b>never drink</b>.'],['She is ___ late.',['always','always is','is always'],0,'Après « be » : She is <b>always</b> late.'],['He speaks English very ___ .',['good','well','goodly'],1,'Adverbe de « good » → <b>well</b>.'],
 ['They walk ___ . (lentement)',['slow','slowly','slowlier'],1,'adjectif + -ly → <b>slowly</b>.'],['We ___ go to the cinema on Sundays.',['sometimes','are sometimes','sometimes are'],0,'<b>sometimes go</b>.'],['The train is very ___ . (rapide)',['fast','fastly','quickly'],0,'« fast » est à la fois adjectif et adverbe.'],
 ['Quelle phrase est correcte ?',['I go often to the market.','I often go to the market.','I go to often the market.'],1,'Avant le verbe → <b>I often go</b>.'],['She works ___ . (dur)',['hard','hardly','hardy'],0,'<b>hard</b> = dur ; « hardly » = à peine.']]},
{id:'infger',emoji:'🔄',titre:'Verbe + -ing ou to + verbe',niv:'A2',rappel:[
 'Après <b>enjoy, like, love, hate, finish, stop</b> : souvent <b>-ing</b> — I enjoy <b>swimming</b>.',
 'Après <b>want, need, hope, decide, learn, plan</b> : <b>to + verbe</b> — I want <b>to learn</b>.','Après une préposition : toujours <b>-ing</b> — Thanks for <b>coming</b>. Après un modal : verbe seul — I can <b>swim</b>.'],
 qs:[['I enjoy ___ to music.',['listen','listening','to listen'],1,'enjoy + <b>-ing</b>.'],['She wants ___ a new job.',['finding','find','to find'],2,'want + <b>to</b> + verbe.'],['We finished ___ at six.',['working','to work','work'],0,'finish + <b>-ing</b>.'],
 ['Thank you for ___ me.',['help','helping','to help'],1,'Après une préposition → <b>helping</b>.'],['He decided ___ the car.',['sell','selling','to sell'],2,'decide + <b>to</b>.'],['I can ___ very well.',['to cook','cook','cooking'],1,'Après « can » : verbe seul.'],
 ['They hope ___ you soon.',['to see','seeing','see'],0,'hope + <b>to</b>.'],['Quelle phrase est correcte ?',['I like to swimming.','I like swimming.','I like swim.'],1,'<b>I like swimming</b> (ou « to swim »).']]},
{id:'pastperf',emoji:'⏮️',titre:'Le plus-que-parfait (past perfect)',niv:'B1',rappel:[
 '<b>Quand l’utiliser ?</b> Quand on parle de <b>deux événements passés</b> : celui qui s’est passé <b>en premier</b> se met au past perfect, l’autre au prétérit — When I arrived, the film <b>had started</b> (il avait déjà commencé).',
 'Forme : <b>had + participe passé</b>. Souvent avec <b>already, before, by the time, after</b>. On l’emploie aussi pour expliquer une cause (He was tired because he <b>hadn’t slept</b>).',
 'Négation : <b>hadn’t</b> + participe. Question : <b>Had</b> you finished ?'],
 qs:[['When we arrived, the train ___ .',['left','had left','has left'],1,'Départ avant l’arrivée → <b>had left</b>.'],['She ___ already eaten when I called.',['has','had','was'],1,'Avant un passé → <b>had</b>.'],['I didn’t know that he ___ married.',['had got','has got','was get'],0,'Antérieur à « didn’t know » → <b>had got</b> (married).'],
 ['By the time he came, we ___ finished.',['have','had','were'],1,'<b>had finished</b>.'],['They ___ never seen snow before the trip.',['had','have','did'],0,'<b>had never seen</b>.'],['After she ___ the book, she slept.',['read','had read','has read'],1,'Action terminée d’abord → <b>had read</b>.'],
 ['___ you eaten before the party ?',['Had','Have','Did'],0,'Question au past perfect → <b>Had</b> you eaten.'],['Quelle phrase est correcte ?',['I had saw him.','I had seen him.','I had see him.'],1,'had + participe passé : <b>had seen</b>.']]},
{id:'cond1',emoji:'🌦️',titre:'Le conditionnel réel (first conditional : if + présent, will)',niv:'B1',rappel:[
 '<b>Quand l’utiliser ?</b> Pour une <b>condition réaliste dans le futur</b> : une possibilité, un avertissement, une promesse — If it rains, we <b>will stay</b> home.',
 'Forme : <b>if + présent, will + verbe</b>. On ne met jamais « will » après « if » : If you <b>come</b>, I’ll be happy.',
 '<b>Unless</b> = if… not — Unless you hurry, you’ll miss the bus. <b>When</b> pour une chose certaine.'],
 qs:[['If it rains, we ___ at home.',['stay','will stay','would stay'],1,'Condition réaliste → <b>will stay</b>.'],['If you ___ me, I will help you.',['ask','will ask','asked'],0,'Après if : présent → <b>ask</b>.'],['I’ll call you if I ___ time.',['have','will have','had'],0,'<b>have</b> (jamais « will have » après if).'],
 ['___ you hurry, you’ll miss the train.',['If','Unless','When'],1,'« à moins que » → <b>Unless</b>.'],['If she ___ late, we will start without her.',['is','will be','would be'],0,'<b>is</b> après if.'],['If we ___ the match, we’ll celebrate.',['win','won','will win'],0,'<b>win</b>.'],
 ['What will you do if you ___ the exam ?',['fail','will fail','failed'],0,'<b>fail</b>.'],['Quelle phrase est correcte ?',['If I will see him, I’ll tell him.','If I see him, I’ll tell him.','If I saw him, I tell him.'],1,'<b>If I see him, I’ll tell him.</b>']]},
{id:'tags',emoji:'🏷️',titre:'Les « question tags » (n’est-ce pas ?)',niv:'B1',rappel:[
 'Un petit bout de question en fin de phrase pour confirmer : It’s cold, <b>isn’t it</b> ?',
 'Phrase positive → tag négatif ; phrase négative → tag positif : You like tea, <b>don’t you</b> ? · She can’t swim, <b>can she</b> ?','Le tag reprend l’auxiliaire : is → isn’t it · have → haven’t you · verbe ordinaire → <b>do / does / did</b>.'],
 qs:[['It’s a nice day, ___ ?',['isn’t it','is it','doesn’t it'],0,'Positif → tag négatif : <b>isn’t it</b>.'],['You don’t smoke, ___ ?',['don’t you','do you','are you'],1,'Négatif → tag positif : <b>do you</b>.'],['She lives here, ___ ?',['isn’t she','doesn’t she','didn’t she'],1,'Présent simple, she → <b>doesn’t she</b>.'],
 ['They have finished, ___ ?',['haven’t they','don’t they','aren’t they'],0,'have → <b>haven’t they</b>.'],['He can’t drive, ___ ?',['can he','can’t he','does he'],0,'<b>can he</b>.'],['You went to the party, ___ ?',['didn’t you','don’t you','weren’t you'],0,'Prétérit (past simple) → <b>didn’t you</b>.'],
 ['Let’s go, ___ ?',['shall we','will we','don’t we'],0,'Après « Let’s » → <b>shall we</b>.'],['Quel tag convient ? « I am late, … »',['aren’t I','amn’t I','isn’t I'],0,'Cas particulier : « I am » → <b>aren’t I</b>.']]},
{id:'cond3',emoji:'↩️',titre:'Les regrets (third conditional : if + had…, would have)',niv:'B2',rappel:[
 '<b>If + had + participe, would have + participe</b> : ce qui aurait pu se passer (mais ne s’est pas passé).','If I <b>had studied</b>, I <b>would have passed</b>. (Je n’ai pas étudié, je n’ai pas réussi.)',
 'Variante : <b>could have / might have</b>. Jamais « would have » après if : If I <b>had known</b>…'],
 qs:[['If I ___ harder, I would have passed.',['studied','had studied','would study'],1,'if + <b>had studied</b>.'],['She would have come if she ___ about it.',['knew','had known','has known'],1,'<b>had known</b>.'],['If we had left earlier, we ___ the train.',['would catch','would have caught','had caught'],1,'<b>would have caught</b>.'],
 ['If he ___ the map, he wouldn’t have got lost.',['had read','read','would read'],0,'<b>had read</b>.'],['I ___ helped you if you had asked.',['would have','will have','had'],0,'<b>would have helped</b>.'],['If it hadn’t rained, we ___ to the beach.',['would go','would have gone','went'],1,'<b>would have gone</b>.'],
 ['What ___ if you had won ?',['would you have done','will you do','did you do'],0,'<b>would you have done</b>.'],['Quelle phrase est correcte ?',['If I would have known, I’d have told you.','If I had known, I’d have told you.','If I knew, I’d have told you.'],1,'Pas de « would » après if → <b>If I had known</b>.']]},
{id:'perfcont',emoji:'⏳',titre:'Le present perfect continu (present perfect continuous)',niv:'B2',rappel:[
 '<b>Quand l’utiliser ?</b> Pour une action <b>commencée dans le passé et qui continue encore</b> (ou qui vient de finir), quand on insiste sur la <b>durée</b> : I <b>have been working</b> here for 3 years · You’re wet ! — I’ve been running.',
 'Forme : <b>have / has been + verbe en -ing</b>. Avec <b>how long</b>, for, since.',
 'Si on donne un <b>résultat précis ou un nombre</b>, on revient au present perfect simple : I <b>have written</b> three letters.'],
 qs:[['I ___ for you for an hour !',['have waited','have been waiting','am wait'],1,'Durée qui continue → <b>have been waiting</b>.'],['How long ___ you been learning English ?',['have','do','did'],0,'<b>have</b> you been learning.'],['She ___ here since 2020.',['has been working','is working','worked'],0,'<b>has been working</b>.'],
 ['They’re tired : they ___ all day.',['have been running','ran','are running'],0,'Cause d’un état présent → <b>have been running</b>.'],['I ___ three emails this morning.',['have been writing','have written','am writing'],1,'Nombre précis → <b>have written</b>.'],['It ___ raining since noon.',['has been','is','was'],0,'<b>has been raining</b>.'],
 ['We ___ for the bus for ages.',['have been waiting','waited','wait'],0,'<b>have been waiting</b>.'],['Quelle phrase est correcte ?',['I am living here since May.','I have been living here since May.','I live here since May.'],1,'<b>have been living</b> + since.']]},
{id:'inversion',emoji:'🎭',titre:'L’inversion après never, rarely, hardly…',niv:'C1',rappel:[
 'Pour insister, on place un mot négatif en tête et on <b>inverse auxiliaire et sujet</b> : <b>Never have I</b> seen such a view.',
 'Mots concernés : never, rarely, seldom, hardly… when, no sooner… than, not only… but also, only after.','<b>Hardly had</b> we arrived <b>when</b> it started to rain. · <b>No sooner had</b> she left <b>than</b> he called.'],
 qs:[['Never ___ such a beautiful sunset.',['I have seen','have I seen','I saw'],1,'Inversion : <b>have I seen</b>.'],['Rarely ___ he complain.',['does','do','is'],0,'<b>does he complain</b>.'],['Hardly had we sat down ___ the lights went out.',['than','when','that'],1,'hardly… <b>when</b>.'],
 ['No sooner had she arrived ___ it started to rain.',['when','than','as'],1,'no sooner… <b>than</b>.'],['Not only ___ late, but he also forgot the documents.',['he was','was he','did he'],1,'<b>was he</b>.'],['Seldom ___ such kindness.',['we have witnessed','have we witnessed','we witnessed'],1,'<b>have we witnessed</b>.'],
 ['Only after the meeting ___ the truth.',['we learned','did we learn','we did learn'],1,'<b>did we learn</b>.'],['Quelle phrase est correcte ?',['Never I have lied to you.','Never have I lied to you.','Never I lied to you have.'],1,'<b>Never have I lied to you.</b>']]},
{id:'causatif',emoji:'🛠️',titre:'Faire faire : have something done',niv:'C1',rappel:[
 '<b>have + objet + participe passé</b> : quelqu’un d’autre fait la chose pour nous — I <b>had my hair cut</b>. (Je me suis fait couper les cheveux.)',
 'Au présent : I <b>have my car repaired</b> every year. Au futur : We’re <b>having the kitchen painted</b>.','On dit aussi <b>get + objet + participe</b> (plus familier). Avec « have somebody do » : I had him <b>fix</b> it.'],
 qs:[['I ___ my car repaired last week.',['had','have had','was having'],0,'Passé → <b>had</b> my car repaired.'],['She is ___ her house painted.',['having','has','had'],0,'Action en cours → <b>having</b>.'],['We need to ___ the windows cleaned.',['have','to have','having'],0,'need to + <b>have</b>.'],
 ['He ___ his hair cut every month.',['has','is','does'],0,'<b>has</b> his hair cut.'],['I had my phone ___ .',['fix','fixed','fixing'],1,'Participe passé → <b>fixed</b>.'],['Quelle phrase veut dire « on m’a volé mon vélo » ?',['I had my bike stolen.','I stole my bike.','I have stolen my bike.'],0,'<b>had my bike stolen</b> : quelque chose qui nous arrive.'],
 ['They’re going to ___ a pizza delivered.',['get','got','getting'],0,'<b>get</b> a pizza delivered.'],['Quelle phrase est correcte ?',['I had cut my hair.','I had my hair cut.','I had my hair cutting.'],1,'<b>I had my hair cut</b> (chez le coiffeur).']]}
);

EXPR.push(...[
{id:'presenter',emoji:'🙋',titre:'Se présenter',niv:'A1',items:[
 ['Hi, my name is Julien.','Bonjour, je m’appelle Julien.'],['Nice to meet you.','Enchanté.'],['I’m from Réunion Island.','Je viens de La Réunion.'],['I live in Saint-Paul.','J’habite à Saint-Paul.'],
 ['I’m an artist and a designer.','Je suis artiste et designer.'],['I speak a little English.','Je parle un peu anglais.'],['How about you?','Et vous ?'],['See you soon!','À bientôt !']]},
{id:'taxi',emoji:'🚕',titre:'Taxi et transports',niv:'A2',items:[
 ['Could you take me to the airport, please?','Pouvez-vous m’emmener à l’aéroport, s’il vous plaît ?'],['How much will it cost?','Combien cela va-t-il coûter ?'],['Could you stop here, please?','Pouvez-vous vous arrêter ici, s’il vous plaît ?'],['Keep the change.','Gardez la monnaie.'],
 ['Which bus goes to the city centre?','Quel bus va au centre-ville ?'],['Does this train stop at Lyon?','Ce train s’arrête-t-il à Lyon ?'],['One return ticket, please.','Un aller-retour, s’il vous plaît.'],['What time is the last bus?','À quelle heure est le dernier bus ?']]},
{id:'excuses',emoji:'🙏',titre:'S’excuser et remercier',niv:'A2',items:[
 ['I’m so sorry about that.','Je suis vraiment désolé pour cela.'],['Sorry I’m late.','Désolé d’être en retard.'],['It’s not your fault.','Ce n’est pas de ta faute.'],['Don’t worry about it.','Ne vous en faites pas.'],
 ['Thank you so much for your help.','Merci beaucoup pour votre aide.'],['That’s very kind of you.','C’est très gentil de votre part.'],['You’re welcome.','Je vous en prie.'],['I really appreciate it.','Je l’apprécie vraiment.']]},
{id:'plainte',emoji:'😤',titre:'Se plaindre poliment',niv:'B1',items:[
 ['I’m afraid there’s a problem with my order.','Je crains qu’il y ait un problème avec ma commande.'],['This isn’t what I asked for.','Ce n’est pas ce que j’avais demandé.'],['Could you look into it, please?','Pourriez-vous vous en occuper, s’il vous plaît ?'],['I’d like a refund, please.','Je voudrais être remboursé, s’il vous plaît.'],
 ['It doesn’t work properly.','Cela ne fonctionne pas correctement.'],['I’ve been waiting for over an hour.','J’attends depuis plus d’une heure.'],['Is there anything you can do?','Y a-t-il quelque chose que vous puissiez faire ?'],['I’d like to speak to the manager.','Je voudrais parler au responsable.']]},
{id:'conseil',emoji:'💡',titre:'Conseils et suggestions',niv:'B1',items:[
 ['If I were you, I’d wait a bit.','À ta place, j’attendrais un peu.'],['Why don’t you try it?','Pourquoi n’essaies-tu pas ?'],['You should talk to her.','Tu devrais lui parler.'],['I’d recommend taking the early train.','Je recommande de prendre le train tôt.'],
 ['What about asking a friend?','Et si tu demandais à un ami ?'],['It might be a good idea to rest.','Ce serait peut-être une bonne idée de se reposer.'],['Have you thought about moving?','As-tu pensé à déménager ?'],['That’s a good point.','C’est un bon argument.']]},
{id:'anecdote',emoji:'📖',titre:'Raconter une histoire',niv:'B2',items:[
 ['Let me tell you what happened.','Laissez-moi vous raconter ce qui s’est passé.'],['It all started when I missed the bus.','Tout a commencé quand j’ai raté le bus.'],['To make a long story short…','Pour faire court…'],['Believe it or not, it worked.','Croyez-le ou non, ça a marché.'],
 ['Out of the blue, the phone rang.','Soudain, le téléphone a sonné.'],['As it turned out, I was wrong.','Il s’est avéré que j’avais tort.'],['The funny thing is that nobody noticed.','Le plus drôle, c’est que personne ne l’a remarqué.'],['In the end, everything went fine.','Finalement, tout s’est bien passé.']]},
{id:'refus',emoji:'🕊️',titre:'Refuser avec tact',niv:'C1',items:[
 ['I’m afraid I’ll have to decline.','Je crains de devoir décliner.'],['I appreciate the offer, but I can’t commit to that.','J’apprécie l’offre, mais je ne peux pas m’engager.'],['Perhaps we could revisit this later.','Nous pourrions peut-être y revenir plus tard.'],['With all due respect, I see it differently.','Avec tout le respect que je vous dois, je vois les choses autrement.'],
 ['That wouldn’t be feasible at this stage.','Ce ne serait pas réalisable à ce stade.'],['I’d rather not, if that’s all right.','Je préférerais ne pas le faire, si cela ne vous dérange pas.'],['Let me think it over and get back to you.','Laissez-moi y réfléchir et je reviens vers vous.'],['I hope you’ll understand my position.','J’espère que vous comprendrez ma position.']]}
].map(t=>({id:t.id,emoji:t.emoji,titre:t.titre,niv:t.niv,items:t.items.map((x,i)=>({id:t.id+i,en:x[0],fr:x[1]}))})));

DIAL.push(
{id:'marche',emoji:'🥭',titre:'Au marché',niv:'A1',lines:[['Seller','Hello! Would you like some mangoes?'],['Marie','Yes, please. How much are they?'],['Seller','Four euros a kilo.'],['Marie','I’ll take two kilos, please.'],['Seller','Anything else?'],['Marie','No, thank you. That’s all.']],
 fr:'Marie achète deux kilos de mangues à quatre euros le kilo.',
 qs:[['Qu’achète Marie ?',['Des mangues','Des bananes','Des oranges'],0,'« some mangoes ».'],['Quel est le prix ?',['4 euros le kilo','2 euros le kilo','4 euros pièce'],0,'« Four euros a kilo ».'],['Combien de kilos prend-elle ?',['Un','Deux','Quatre'],1,'« two kilos ».']]},
{id:'taxiD',emoji:'🚕',titre:'Dans un taxi',niv:'A2',lines:[['Driver','Where to?'],['Tom','The railway station, please. My train leaves at half past four.'],['Driver','No problem. It’s about fifteen minutes from here.'],['Tom','Great. How much will it cost?'],['Driver','Around twelve euros, depending on traffic.'],['Tom','That’s fine. Thanks.']],
 fr:'Tom va à la gare en taxi ; la course dure environ 15 minutes et coûte environ 12 €.',
 qs:[['Où va Tom ?',['À la gare','À l’aéroport','À l’hôtel'],0,'« The railway station ».'],['Combien de temps dure le trajet ?',['5 minutes','15 minutes','30 minutes'],1,'« about fifteen minutes ».'],['De quoi dépend le prix ?',['De la météo','De la circulation','Des bagages'],1,'« depending on traffic ».']]},
{id:'appart',emoji:'🏠',titre:'Visiter un appartement',niv:'B1',lines:[['Agent','This is the living room. As you can see, it gets a lot of light.'],['Sophie','It’s lovely. Is the kitchen equipped?'],['Agent','Yes, the fridge and the oven are included, but not the washing machine.'],['Sophie','And how much is the rent?'],['Agent','It’s nine hundred euros a month, plus charges.'],['Sophie','I’ll think about it and let you know by tomorrow.']],
 fr:'Sophie visite un appartement lumineux à 900 € par mois plus charges ; le lave-linge n’est pas fourni.',
 qs:[['Qu’est-ce qui n’est pas inclus ?',['Le four','Le réfrigérateur','Le lave-linge'],2,'« but not the washing machine ».'],['Quel est le loyer ?',['900 € par mois, plus charges','900 € charges comprises','800 € par mois'],0,'« nine hundred euros a month, plus charges ».'],['Que répond Sophie ?',['Elle prend l’appartement','Elle répondra demain','Elle refuse'],1,'« let you know by tomorrow ».']]},
{id:'banque',emoji:'🏦',titre:'À la banque',niv:'B2',lines:[['Clerk','How can I help you today?'],['Paul','I’d like to open a business account. I’ve just registered as self-employed.'],['Clerk','Of course. Could you bring proof of identity and your registration certificate?'],['Paul','I have both with me. Are there any monthly fees?'],['Clerk','There’s a flat fee of eight euros, waived for the first six months.'],['Paul','That sounds reasonable. What’s the next step?']],
 fr:'Paul ouvre un compte professionnel ; frais de 8 € par mois, offerts pendant six mois.',
 qs:[['Que veut ouvrir Paul ?',['Un compte professionnel','Un prêt','Un livret d’épargne'],0,'« a business account ».'],['Quels documents faut-il ?',['Un justificatif d’identité et un certificat d’enregistrement','Un bulletin de salaire','Un contrat de travail'],0,'« proof of identity and your registration certificate ».'],['Que veut dire « waived » ?',['Offert, supprimé','Doublé','Facturé plus tard'],0,'« waived » = les frais ne sont pas facturés.']]},
{id:'conf',emoji:'🎤',titre:'Après une conférence',niv:'B2',lines:[['Anna','I found your talk on sustainable design really thought-provoking.'],['Luc','Thank you. Did anything in particular stand out?'],['Anna','The idea that repairing could be more valuable than recycling. I’d never thought of it that way.'],['Luc','It’s a shift in mindset. We’ve been taught to replace things rather than mend them.'],['Anna','Do you think that’s changing?'],['Luc','Slowly, yes, especially among younger people, though it still depends on how easy repairs are made.']],
 fr:'Anna et Luc parlent de réparation plutôt que de recyclage, un changement d’état d’esprit encore lent.',
 qs:[['Quelle idée a marqué Anna ?',['Réparer vaut parfois mieux que recycler','Recycler est inutile','Acheter neuf est plus durable'],0,'« repairing could be more valuable than recycling ».'],['Selon Luc, qu’a-t-on appris ?',['À réparer','À remplacer plutôt que réparer','À recycler'],1,'« replace things rather than mend them ».'],['Le changement est…',['Rapide','Lent','Inexistant'],1,'« Slowly, yes ».']]},
{id:'greve',emoji:'🗳️',titre:'Une discussion sur le travail',niv:'C1',lines:[['Host','Some argue that a four-day working week would boost productivity. Where do you stand?'],['Eva','I’m cautiously in favour. Several pilot schemes have shown that output barely dropped, whereas well-being improved considerably.'],['Mark','I wouldn’t jump to conclusions. Those trials mostly involved office-based firms; it’s far less clear how it would work in healthcare or retail.'],['Eva','That’s a fair point, although the principle could be adapted rather than applied uniformly.'],['Mark','Adapted, perhaps, but at what cost to smaller businesses?'],['Host','We’ll come back to that after the break.']],
 fr:'Eva est prudemment favorable à la semaine de quatre jours ; Mark doute de sa faisabilité hors des bureaux et pour les petites entreprises.',
 qs:[['Quelle est la position d’Eva ?',['Prudemment favorable','Totalement contre','Indifférente'],0,'« cautiously in favour ».'],['Quelle réserve Mark émet-il ?',['Les essais concernaient surtout des bureaux','La productivité a chuté','Le bien-être a baissé'],0,'« mostly involved office-based firms ».'],['Que veut dire « uniformly » ?',['De la même façon partout','Rapidement','Avec prudence'],0,'« uniformly » = de manière uniforme.']]}
);

PRON.push(
{id:'oa',emoji:'👂',titre:'coat / caught',tip:'« o » fermé qui glisse (coat, boat) ou « o » ouvert et court (caught, bought).',pairs:[['coat','caught'],['boat','bought'],['low','law'],['note','not'],['cost','coast']]},
{id:'ng',emoji:'👂',titre:'sing / sin',tip:'« ng » = le son nasal du fond de la gorge, sans « g » dur ; « n » = langue contre les dents du haut.',pairs:[['sing','sin'],['wing','win'],['king','kin'],['long','lawn'],['thing','thin']]},
{id:'jy',emoji:'👂',titre:'jam / yam',tip:'« j » = « dj » (jam, jet) ; « y » = « i » rapide comme dans « yeux » (yet, year).',pairs:[['jam','yam'],['jet','yet'],['joke','yolk'],['jeer','year']]},
{id:'pb',emoji:'👂',titre:'pen / Ben',tip:'« p » : petit souffle d’air devant la bouche (pen) ; « b » : pas de souffle, la voix vibre (Ben).',pairs:[['pen','Ben'],['pack','back'],['pig','big'],['pill','bill'],['cap','cab'],['rope','robe']]},
{id:'dth',emoji:'👂',titre:'day / they',tip:'« d » : langue contre le palais ; « th » voisé (they, then) : langue entre les dents, la voix vibre.',pairs:[['day','they'],['dare','there'],['den','then'],['breed','breathe'],['load','loathe']]},
{id:'wv',emoji:'👂',titre:'west / vest',tip:'« w » : lèvres arrondies, sans toucher les dents ; « v » : dents du haut sur la lèvre du bas.',pairs:[['west','vest'],['wine','vine'],['worse','verse'],['wary','very'],['wheel','veal']]},
{id:'ear',emoji:'👂',titre:'beer / bear',tip:'« eer » finit sur un « eu » (beer, hear) ; « air » finit sur un « è » long (bear, hair).',pairs:[['beer','bear'],['hear','hair'],['deer','dare'],['fear','fair'],['peer','pair']]}
);

/* Verbes irréguliers en plus : insérés à leur place dans la liste (du plus courant au plus rare), les anciens verbes gardent leur identifiant */
(function(){
 const ADD=[ /* [après le verbe, [[inf,passé,participe,fr],…]] */
  ['tell',[['become','became','become','devenir'],['sell','sold','sold','vendre'],['mean','meant','meant','signifier, vouloir dire']]],
  ['put',[['let','let','let','laisser, permettre'],['set','set','set','poser, régler'],['hit','hit','hit','frapper'],['hurt','hurt','hurt','faire mal, blesser']]],
  ['meet',[['lay','laid','laid','poser, étendre'],['beat','beat','beaten','battre'],['bet','bet','bet','parier'],['deal','dealt','dealt','traiter, s’occuper de']]],
  ['lose',[['light','lit','lit','allumer, éclairer'],['shine','shone','shone','briller'],['stick','stuck','stuck','coller, rester coincé'],['spread','spread','spread','étaler, se répandre'],['split','split','split','fendre, partager']]],
  ['shake',[['bend','bent','bent','plier, courber'],['bear','bore','borne','supporter, porter'],['seek','sought','sought','chercher, rechercher'],['slide','slid','slid','glisser'],['spin','spun','spun','faire tourner'],['strike','struck','struck','frapper, heurter']]],
  ['lie',[['bind','bound','bound','lier, attacher'],['bleed','bled','bled','saigner'],['breed','bred','bred','élever, faire naître'],['burst','burst','burst','éclater'],['cling','clung','clung','s’accrocher'],['creep','crept','crept','ramper, se glisser'],['flee','fled','fled','fuir'],['grind','ground','ground','moudre, broyer'],['kneel','knelt','knelt','s’agenouiller'],['leap','leapt','leapt','bondir'],['shrink','shrank','shrunk','rétrécir'],['spring','sprang','sprung','jaillir, bondir'],['sting','stung','stung','piquer'],['swing','swung','swung','se balancer'],['withdraw','withdrew','withdrawn','retirer, se retirer'],['overcome','overcame','overcome','surmonter'],['undergo','underwent','undergone','subir'],['forbid','forbade','forbidden','interdire'],['spit','spat','spat','cracher'],['wring','wrung','wrung','tordre, essorer']]]
 ];
 if(typeof IRR==='undefined'||IRR.some(v=>v.inf==='become'))return;
 let n=0;
 ADD.forEach(([after,vs])=>{let i=IRR.findIndex(v=>v.inf===after);if(i<0)i=IRR.length-1;
  IRR.splice(i+1,0,...vs.map(v=>({id:'x'+(n++),lvl:1,inf:v[0],p:v[1],pp:v[2],fr:v[3]})));});
 IRR.forEach((v,i)=>{v.lvl=Math.floor(i*5/IRR.length)+1;});
})();

EXPR.push(...[
{id:'resto2',emoji:'🍽️',titre:'Commander au restaurant',niv:'A1',items:[
 ['Can I see the menu, please?','Puis-je voir la carte, s’il vous plaît ?'],['I’d like the fish, please.','Je voudrais le poisson, s’il vous plaît.'],['Just water for me, thanks.','Juste de l’eau pour moi, merci.'],['Is it spicy?','Est-ce que c’est épicé ?'],['The bill, please.','L’addition, s’il vous plaît.'],['It was delicious!','C’était délicieux !']]},
{id:'direction2',emoji:'🧭',titre:'Demander son chemin',niv:'A1',items:[
 ['Excuse me, where is the station?','Excusez-moi, où est la gare ?'],['Is it far from here?','C’est loin d’ici ?'],['Turn left at the corner.','Tournez à gauche au coin.'],['Go straight on for two hundred metres.','Continuez tout droit sur deux cents mètres.'],['It’s next to the bank.','C’est à côté de la banque.'],['Could you show me on the map?','Pourriez-vous me le montrer sur la carte ?']]},
{id:'rdv',emoji:'📅',titre:'Fixer un rendez-vous',niv:'A2',items:[
 ['Are you free on Tuesday?','Es-tu libre mardi ?'],['Shall we meet at ten?','On se retrouve à dix heures ?'],['Let me check my diary.','Laisse-moi regarder mon agenda.'],['Could we move it to Thursday?','Pourrait-on le décaler à jeudi ?'],['I’m running a bit late.','Je suis un peu en retard.'],['See you there!','On se voit là-bas !']]},
{id:'parlreu',emoji:'💼',titre:'Parler en réunion',niv:'B1',items:[
 ['Let’s get started.','Commençons.'],['Could you go over that again?','Pourriez-vous reprendre cela ?'],['I’d like to add something.','J’aimerais ajouter quelque chose.'],['That’s a fair point.','C’est un argument valable.'],['Let’s move on to the next item.','Passons au point suivant.'],['We’ll follow up by email.','Nous ferons un suivi par mail.']]},
{id:'projet',emoji:'🎨',titre:'Présenter son projet',niv:'B2',items:[
 ['The project aims to raise awareness about the environment.','Le projet vise à sensibiliser à l’environnement.'],['We work with local communities.','Nous travaillons avec les communautés locales.'],['What makes it unique is the way it reuses materials.','Ce qui le rend unique, c’est sa façon de réutiliser les matériaux.'],['We are looking for partners and funding.','Nous cherchons des partenaires et des financements.'],['It has been running for three years.','Il existe depuis trois ans.'],['I’d be happy to answer any questions.','Je répondrai volontiers à vos questions.']]},
{id:'nuance2',emoji:'🎯',titre:'Nuancer son propos',niv:'C1',items:[
 ['To a certain extent, that’s true.','Dans une certaine mesure, c’est vrai.'],['That said, we shouldn’t overlook the risks.','Cela dit, il ne faut pas négliger les risques.'],['It’s not as clear-cut as it seems.','Ce n’est pas aussi tranché qu’il y paraît.'],['I’m inclined to think otherwise.','J’aurais plutôt tendance à penser le contraire.'],['By and large, the results are encouraging.','Dans l’ensemble, les résultats sont encourageants.'],['Admittedly, there is room for improvement.','Certes, il y a une marge de progression.']]}
].map(t=>({id:t.id,emoji:t.emoji,titre:t.titre,niv:t.niv,items:t.items.map((x,i)=>({id:t.id+i,en:x[0],fr:x[1]}))})));

DIAL.push(
{id:'cafe2',emoji:'☕',titre:'Commander un café',niv:'A1',lines:[['Waiter','Good morning. What would you like?'],['Anna','A coffee with milk, please.'],['Waiter','Small or large?'],['Anna','Large, please. And a croissant.'],['Waiter','That’s five euros fifty.'],['Anna','Here you are. Thank you!']],
 fr:'Anna commande un grand café au lait et un croissant : 5,50 €.',
 qs:[['Que boit Anna ?',['Un café au lait','Un thé','Un jus'],0,'« A coffee with milk ».'],['Quelle taille choisit-elle ?',['Petite','Grande','Moyenne'],1,'« Large, please ».'],['Combien paie-t-elle ?',['5,50 €','4,50 €','15 €'],0,'« five euros fifty ».']]},
{id:'medecin2',emoji:'🩺',titre:'Chez le médecin',niv:'A2',lines:[['Doctor','What seems to be the problem?'],['Paul','I’ve had a sore throat and a headache since Monday.'],['Doctor','Do you have a fever?'],['Paul','Yes, a little. Thirty-eight degrees.'],['Doctor','I’ll write you a prescription. Rest and drink plenty of water.'],['Paul','Thank you, doctor.']],
 fr:'Paul a mal à la gorge et à la tête depuis lundi ; le médecin prescrit des médicaments et du repos.',
 qs:[['Depuis quand Paul est-il malade ?',['Depuis lundi','Depuis hier','Depuis un mois'],0,'« since Monday ».'],['Quelle est sa température ?',['36','38','40'],1,'« Thirty-eight degrees ».'],['Que conseille le médecin ?',['Du sport','Du repos et de l’eau','Un voyage'],1,'« Rest and drink plenty of water ».']]},
{id:'entretien2',emoji:'💼',titre:'Entretien d’embauche',niv:'B1',lines:[['Manager','Tell me about your previous experience.'],['Lea','I worked for three years as a graphic designer in a small studio.'],['Manager','What would you say is your greatest strength?'],['Lea','I’m very organised, and I enjoy working in a team.'],['Manager','When could you start?'],['Lea','I could start at the beginning of next month.']],
 fr:'Léa, graphiste depuis trois ans, passe un entretien ; elle peut commencer le mois prochain.',
 qs:[['Quel est le métier précédent de Léa ?',['Graphiste','Professeure','Vendeuse'],0,'« graphic designer ».'],['Quelle est sa force ?',['Elle est organisée','Elle est rapide','Elle parle trois langues'],0,'« very organised ».'],['Quand peut-elle commencer ?',['Demain','Début du mois prochain','Dans un an'],1,'« the beginning of next month ».']]},
{id:'voyage',emoji:'✈️',titre:'Vol annulé',niv:'B1',lines:[['Agent','I’m afraid your flight has been cancelled because of the storm.'],['Sam','That’s a nightmare. Is there another flight today?'],['Agent','There’s one tomorrow morning. We can book you into a hotel for the night.'],['Sam','All right. Will the airline cover the cost?'],['Agent','Yes, the hotel and meals are included.'],['Sam','Thank you for your help.']],
 fr:'Le vol de Sam est annulé à cause de la tempête ; la compagnie lui propose un vol demain et paie l’hôtel.',
 qs:[['Pourquoi le vol est-il annulé ?',['À cause d’une grève','À cause d’une tempête','À cause d’une panne'],1,'« because of the storm ».'],['Quand est le prochain vol ?',['Ce soir','Demain matin','Dans une semaine'],1,'« tomorrow morning ».'],['Qui paie l’hôtel ?',['Sam','La compagnie','Personne'],1,'« the hotel and meals are included ».']]},
{id:'atelier2',emoji:'🎨',titre:'Présenter une exposition',niv:'B2',lines:[['Visitor','What inspired this exhibition?'],['Artist','We wanted to explore how objects can be repaired rather than thrown away.'],['Visitor','So the cracks are part of the design?'],['Artist','Exactly. Each repair tells a story about the people who used the object.'],['Visitor','That’s a refreshing way of looking at waste.'],['Artist','We hope it encourages visitors to rethink what they consider worthless.']],
 fr:'Un duo d’artistes explique que son exposition montre la réparation comme une histoire et non comme un défaut.',
 qs:[['De quoi parle l’exposition ?',['De la réparation des objets','De la peinture','De la musique'],0,'« repaired rather than thrown away ».'],['Que représentent les fissures ?',['Une erreur','Une partie du design','Un danger'],1,'« part of the design ».'],['Quel est le souhait des artistes ?',['Vendre plus','Faire repenser ce qu’on juge sans valeur','Gagner un prix'],1,'« rethink what they consider worthless ».']]},
{id:'teletravail',emoji:'🗣️',titre:'Un débat sur le télétravail',niv:'C1',lines:[['Host','Is remote work here to stay, in your view?'],['Nora','Largely, yes. However, it has blurred the line between work and private life.'],['Ravi','I’d argue the opposite: flexibility has made people more productive and less stressed.'],['Nora','That may hold for some, but isolation is a real concern for younger employees.'],['Ravi','Fair enough, though companies could address that with regular meetings.'],['Host','So perhaps the answer lies in a balance between the two.']],
 fr:'Nora et Ravi débattent du télétravail : brouillage vie privée/travail contre souplesse ; l’animateur conclut à un équilibre.',
 qs:[['Quel risque Nora mentionne-t-elle ?',['Le coût','L’isolement des plus jeunes','Le bruit'],1,'« isolation is a real concern for younger employees ».'],['Quel avantage cite Ravi ?',['Plus de productivité','Des salaires plus hauts','Moins de réunions'],0,'« more productive and less stressed ».'],['Quelle est la conclusion de l’animateur ?',['Tout le monde en présentiel','Un équilibre entre les deux','Arrêter le télétravail'],1,'« a balance between the two ».']]}
);

/* niveau de chaque série de sons (onglets A1 → C1 dans Prononciation, niveau propre dans « Ma progression ») */
(function(){const N={i:'A1',th:'A1',rl:'A1',jy:'A1',u:'A2',a:'A2',e:'A2',vb:'A2',pb:'A2',sz:'B1',chsh:'B1',wv:'B1',dth:'B1',oa:'B2',ng:'B2',or:'C1',ear:'C1'};
 if(typeof PRON!=='undefined')PRON.forEach(s=>{if(N[s.id])s.niv=N[s.id]});})();

/* séries de sons plus difficiles (B2 et C1) */
PRON.push(
{id:'ar',niv:'B2',emoji:'👂',titre:'hat / heart',tip:'« a » court et ouvert (hat, cut) ou « ar » long, bouche grande ouverte, sans rouler le « r » (heart, cart).',pairs:[['hat','heart'],['pack','park'],['cut','cart'],['stuck','stark'],['bud','bard']]},
{id:'uf',niv:'B2',emoji:'👂',titre:'full / fool',tip:'« u » court et détendu (full, look, could) ou « ou » long et tendu (fool, Luke, cooed).',pairs:[['full','fool'],['pull','pool'],['look','Luke'],['wood','wooed'],['could','cooed']]},
{id:'jch',niv:'B2',emoji:'👂',titre:'jeep / cheap',tip:'« j » = « dj » avec la voix (jeep, jar) ; « ch » = « tch » sans voix (cheap, char).',pairs:[['jeep','cheap'],['jar','char'],['joke','choke'],['gin','chin'],['edge','etch']]},
{id:'dv',niv:'C1',emoji:'👂',titre:'bed / bet',tip:'À la fin du mot, la voyelle est plus longue avant un son voisé (bed, seed, rise) et plus courte avant un son sourd (bet, seat, rice).',pairs:[['bed','bet'],['bad','bat'],['seed','seat'],['rise','rice'],['safe','save']]},
{id:'thf',niv:'C1',emoji:'👂',titre:'cloth / clothe',tip:'Nom en « th » sourd (cloth, bath, teeth) ; verbe en « th » voisé avec un « e » final (clothe, bathe, teethe).',pairs:[['cloth','clothe'],['bath','bathe'],['teeth','teethe'],['wreath','wreathe']]},
{id:'shzh',niv:'C1',emoji:'👂',titre:'pressure / pleasure',tip:'« sh » = « ch » français sans voix (pressure, fission) ; « zh » = « j » français avec la voix (pleasure, fusion).',pairs:[['pressure','pleasure'],['fission','fusion'],['mesher','measure'],['Asher','azure']]},
{id:'ngk',niv:'C1',emoji:'👂',titre:'thing / think',tip:'« ng » finit nasal sans « k » (thing, sing) ; « nk » ajoute un petit « k » à la fin (think, sink).',pairs:[['thing','think'],['sing','sink'],['ring','rink'],['wing','wink'],['bang','bank']]}
);

/* prépositions : lieu, mouvement, temps, particules (off / up…), verbes + préposition */
GRAM.push(
{id:'lieu',emoji:'🧭',titre:'Où est-ce ? under, over, between, next to…',niv:'A2',rappel:[
 '<b>under</b> = sous · <b>over / above</b> = au-dessus · <b>between</b> = entre (deux) · <b>among</b> = parmi (plusieurs) · <b>next to / beside</b> = à côté de.',
 '<b>in front of</b> = devant · <b>behind</b> = derrière · <b>opposite</b> = en face de · <b>near</b> = près de · <b>inside / outside</b> = à l’intérieur / à l’extérieur.',
 'The cat is <b>under</b> the table. · The bank is <b>opposite</b> the station.'],
 qs:[['The cat is sleeping ___ the table. (sous)',['over','under','between'],1,'Sous → <b>under</b>.'],['The pharmacy is ___ the bank and the bakery. (entre les deux)',['between','among','behind'],0,'Entre deux → <b>between</b>.'],['She stood ___ the crowd. (parmi)',['between','among','opposite'],1,'Parmi plusieurs → <b>among</b>.'],
 ['My house is ___ the school. (à côté)',['next to','under','over'],0,'À côté de → <b>next to</b>.'],['There is a lamp ___ the table. (au-dessus)',['over','between','behind'],0,'Au-dessus → <b>over</b>.'],['The car is ___ the house, in the garden. (derrière)',['in front of','behind','opposite'],1,'Derrière → <b>behind</b>.'],
 ['The café is ___ the cinema, on the other side of the street.',['opposite','inside','among'],0,'En face de → <b>opposite</b>.'],['It is cold ___ . Let’s go in. (à l’extérieur)',['outside','inside','between'],0,'À l’extérieur → <b>outside</b>.']]},
{id:'mouvement',emoji:'🚶',titre:'Se déplacer : to, into, from, through…',niv:'A2',rappel:[
 '<b>to</b> = vers, jusqu’à (go <b>to</b> school) · <b>from</b> = depuis, de (from Paris) · <b>into</b> = dans (entrer) · <b>out of</b> = hors de (sortir).',
 '<b>through</b> = à travers (a tunnel) · <b>across</b> = de l’autre côté / en traversant · <b>along</b> = le long de · <b>around</b> = autour · <b>past</b> = devant, en passant.',
 'Pas de « to » avec <b>home</b> : I go <b>home</b>. · On dit <b>arrive in</b> (ville) / <b>arrive at</b> (lieu précis).'],
 qs:[['I go ___ work by bus.',['to','into','at'],0,'Direction → <b>to</b>.'],['She walked ___ the room and sat down. (elle est entrée dans)',['into','through','along'],0,'Entrer dans → <b>into</b>.'],['We drove ___ the tunnel.',['through','across','past'],0,'À travers un tunnel → <b>through</b>.'],
 ['Walk ___ the river for ten minutes. (le long de)',['along','across','into'],0,'Le long de → <b>along</b>.'],['He ran ___ the bakery without stopping. (devant)',['past','to','from'],0,'Passer devant → <b>past</b>.'],['I’m going ___ now. (à la maison)',['to home','home','at home'],1,'Avec home, pas de to → <b>home</b>.'],
 ['We arrived ___ Paris at noon.',['to','in','into'],1,'Ville → <b>arrive in</b>.'],['He took a book ___ the shelf. (sortir de)',['out of','into','along'],0,'Hors de → <b>out of</b>.']]},
{id:'tempsprep',emoji:'⏳',titre:'For / since / during / by / until',niv:'B1',rappel:[
 '<b>for</b> + durée (for two hours) · <b>since</b> + point de départ (since Monday, since 2020) : avec le present perfect.',
 '<b>during</b> + un événement ou une période (during the meeting) · <b>while</b> + sujet + verbe (while I was cooking).',
 '<b>by</b> = au plus tard (by Friday) · <b>until / till</b> = jusqu’à (until Friday : l’action dure jusque-là).'],
 qs:[['I have lived here ___ ten years.',['for','since','during'],0,'Durée → <b>for</b>.'],['I have worked here ___ 2019.',['for','since','by'],1,'Point de départ → <b>since</b>.'],['She fell asleep ___ the film.',['during','while','for'],0,'Devant un nom → <b>during</b>.'],
 ['He called ___ I was cooking.',['during','while','since'],1,'Devant sujet + verbe → <b>while</b>.'],['Please send it ___ Friday at the latest.',['until','by','during'],1,'Au plus tard → <b>by</b>.'],['I will wait here ___ you come back.',['by','until','since'],1,'Jusqu’à ce que → <b>until</b>.'],
 ['We have known each other ___ we were children.',['for','since','during'],1,'Point de départ → <b>since</b>.'],['They stayed in Rome ___ three weeks.',['for','since','by'],0,'Durée → <b>for</b>.']]},
{id:'particules',emoji:'🔛',titre:'On / off / up / down / out dans les verbes',niv:'B1',rappel:[
 'Une petite particule change le sens du verbe : <b>turn on / off</b> = allumer / éteindre · <b>put on / take off</b> = enfiler / enlever.',
 '<b>up</b> = vers le haut, ou « jusqu’au bout » (finish up) · <b>down</b> = vers le bas, ou diminuer (turn down) · <b>out</b> = sortir, ou « complètement » (work out, find out).',
 'Avec un nom, on peut dire <b>turn off the light</b> ou <b>turn the light off</b> ; avec un pronom : <b>turn it off</b> (jamais « turn off it »).'],
 qs:[['It’s dark. Please ___ the light.',['turn on','turn off','turn down'],0,'Allumer → <b>turn on</b>.'],['It’s hot. Please ___ your jacket.',['put off','take off','give up'],1,'Enlever → <b>take off</b>.'],['The music is too loud. Can you ___ ?',['turn it down','turn down it','turn on it'],0,'Avec un pronom : <b>turn it down</b>.'],
 ['I don’t know the answer. I will ___ .',['find out','find in','find on'],0,'Découvrir → <b>find out</b>.'],['Don’t ___ ! You can do it.',['give up','give on','give off'],0,'Abandonner → <b>give up</b>.'],['Please ___ your phone before the film.',['switch off','switch down','switch out'],0,'Éteindre → <b>switch off</b>.'],
 ['He ___ the old sofa and bought a new one. (jeter)',['threw away','threw on','threw up'],0,'Jeter → <b>throw away</b>.'],['Quelle phrase est correcte ?',['Turn off it.','Turn it off.','Turn off him it.'],1,'Pronom au milieu : <b>turn it off</b>.']]},
{id:'verbprep',emoji:'🔗',titre:'Verbes + préposition : depend on, look for…',niv:'B2',rappel:[
 'Beaucoup de verbes anglais vont avec une préposition précise, souvent différente du français : <b>depend on</b> (dépendre de) · <b>look for</b> (chercher) · <b>wait for</b> (attendre) · <b>listen to</b> (écouter).',
 '<b>think about</b> (penser à) · <b>ask for</b> (demander) · <b>agree with</b> (être d’accord avec) · <b>apologise for</b> (s’excuser de) · <b>believe in</b> (croire en).',
 'À retenir : on dit <b>look for</b> sans « chercher » : I’m looking <b>for</b> my keys. Après la préposition : un nom ou un verbe en <b>-ing</b>.'],
 qs:[['It depends ___ the weather.',['of','on','from'],1,'Dépendre de → <b>depend on</b>.'],['I’m looking ___ my keys.',['for','at','to'],0,'Chercher → <b>look for</b>.'],['We are waiting ___ the bus.',['to','for','at'],1,'Attendre → <b>wait for</b>.'],
 ['She apologised ___ being late.',['for','of','about'],0,'S’excuser de → <b>apologise for</b>.'],['I agree ___ you.',['with','to','on'],0,'Être d’accord avec → <b>agree with</b>.'],['Do you believe ___ ghosts ?',['on','in','at'],1,'Croire en → <b>believe in</b>.'],
 ['Listen ___ me carefully.',['to','at','for'],0,'Écouter → <b>listen to</b>.'],['He is thinking ___ changing his job.',['of','about','to'],1,'Penser à → <b>think about</b> + -ing.']]}
);
