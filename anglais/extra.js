/* Anglais — verbes irréguliers et grammaire. Formes séparées par « / » = toutes acceptées. */
const IRR=[
 [1,'be','was/were','been','être'],[1,'have','had','had','avoir'],[1,'do','did','done','faire'],[1,'go','went','gone','aller'],
 [1,'come','came','come','venir'],[1,'see','saw','seen','voir'],[1,'take','took','taken','prendre'],[1,'make','made','made','fabriquer'],
 [1,'get','got','got/gotten','obtenir'],[1,'give','gave','given','donner'],[1,'eat','ate','eaten','manger'],[1,'drink','drank','drunk','boire'],
 [1,'write','wrote','written','écrire'],[1,'read','read','read','lire'],[1,'say','said','said','dire'],[1,'know','knew','known','savoir, connaître'],
 [1,'think','thought','thought','penser'],[1,'buy','bought','bought','acheter'],[1,'bring','brought','brought','apporter'],[1,'run','ran','run','courir'],
 [1,'sit','sat','sat','s’asseoir'],[1,'stand','stood','stood','être debout'],[1,'sleep','slept','slept','dormir'],[1,'speak','spoke','spoken','parler'],
 [1,'find','found','found','trouver'],[1,'tell','told','told','raconter'],[1,'put','put','put','poser'],[1,'leave','left','left','partir, quitter'],[1,'meet','met','met','rencontrer'],
 [2,'begin','began','begun','commencer'],[2,'break','broke','broken','casser'],[2,'choose','chose','chosen','choisir'],[2,'draw','drew','drawn','dessiner'],
 [2,'drive','drove','driven','conduire'],[2,'fall','fell','fallen','tomber'],[2,'feel','felt','felt','ressentir'],[2,'fly','flew','flown','voler (dans les airs)'],
 [2,'forget','forgot','forgotten','oublier'],[2,'hear','heard','heard','entendre'],[2,'hold','held','held','tenir'],[2,'keep','kept','kept','garder'],
 [2,'lose','lost','lost','perdre'],[2,'pay','paid','paid','payer'],[2,'send','sent','sent','envoyer'],[2,'sing','sang','sung','chanter'],
 [2,'swim','swam','swum','nager'],[2,'teach','taught','taught','enseigner'],[2,'wear','wore','worn','porter (un vêtement)'],[2,'win','won','won','gagner'],
 [2,'build','built','built','construire'],[2,'catch','caught','caught','attraper'],[2,'cost','cost','cost','coûter'],[2,'cut','cut','cut','couper'],
 [3,'bite','bit','bitten','mordre'],[3,'blow','blew','blown','souffler'],[3,'dig','dug','dug','creuser'],[3,'feed','fed','fed','nourrir'],
 [3,'fight','fought','fought','se battre'],[3,'forgive','forgave','forgiven','pardonner'],[3,'freeze','froze','frozen','geler'],[3,'grow','grew','grown','grandir, cultiver'],
 [3,'hang','hung','hung','accrocher'],[3,'hide','hid','hidden','cacher'],[3,'lead','led','led','mener'],[3,'lend','lent','lent','prêter'],
 [3,'ride','rode','ridden','monter (vélo, cheval)'],[3,'ring','rang','rung','sonner'],[3,'rise','rose','risen','se lever (soleil)'],[3,'shake','shook','shaken','secouer'],
 [3,'shoot','shot','shot','tirer'],[3,'shut','shut','shut','fermer'],[3,'sink','sank','sunk','couler'],[3,'steal','stole','stolen','voler (dérober)'],
 [3,'swear','swore','sworn','jurer'],[3,'throw','threw','thrown','lancer'],[3,'wake','woke','woken','se réveiller'],[3,'tear','tore','torn','déchirer'],
 [3,'spend','spent','spent','dépenser, passer (du temps)'],[3,'understand','understood','understood','comprendre'],[3,'sweep','swept','swept','balayer'],[3,'lie','lay','lain','être allongé']
].map((v,i)=>({id:'v'+i,lvl:v[0],inf:v[1],p:v[2],pp:v[3],fr:v[4]}));

const GRAM=[
{id:'etre',emoji:'🙋',titre:'Être : am / is / are',niv:'A1',rappel:[
 '<b>I am</b> · <b>you are</b> · <b>he / she / it is</b> · <b>we / you / they are</b>',
 'Négation : I am not · he <b>isn’t</b> · they <b>aren’t</b>.','Question : <b>Are</b> you tired ? · <b>Is</b> she here ?'],
 qs:[['I ___ a student.',['am','is','are'],0,'Avec « I », on utilise <b>am</b>.'],['She ___ my sister.',['am','is','are'],1,'he / she / it → <b>is</b>.'],['They ___ in the garden.',['am','is','are'],2,'they → <b>are</b>.'],
 ['___ you tired ?',['Is','Are','Am'],1,'you → <b>are</b>, donc « Are you… ? ».'],['It ___ not cold today.',['are','am','is'],2,'it → <b>is</b> : « It is not cold » ou « It isn’t cold ».'],['We ___ friends.',['is','am','are'],2,'we → <b>are</b>.'],
 ['___ he a doctor ?',['Is','Are','Am'],0,'he → <b>is</b>, donc « Is he… ? ».'],['My parents ___ at home.',['is','are','am'],1,'« My parents » = pluriel (they) → <b>are</b>.']]},
{id:'article',emoji:'🍎',titre:'A / an et le pluriel',niv:'A1',rappel:[
 '<b>a</b> devant un son consonne (a book), <b>an</b> devant un son voyelle (an apple).',
 'Pluriel : + <b>s</b> (cats) ; + <b>es</b> après s, x, ch, sh (boxes) ; consonne + y → <b>ies</b> (baby → babies).',
 'Irréguliers : man → <b>men</b>, woman → <b>women</b>, child → <b>children</b>, foot → <b>feet</b>.'],
 qs:[['I eat ___ apple.',['a','an','many'],1,'« apple » commence par une voyelle → <b>an</b>.'],['She has ___ dog.',['a','an','many'],0,'« dog » commence par une consonne → <b>a</b>.'],['Pluriel de « box » :',['boxs','boxes','boxen'],1,'Après x on ajoute <b>es</b>.'],
 ['Pluriel de « child » :',['childs','childes','children'],2,'Pluriel irrégulier : <b>children</b>.'],['___ umbrella is on the chair.',['A','An','Some'],1,'« umbrella » commence par un son voyelle → <b>An</b>.'],['I wait for ___ hour.',['a','an','many'],1,'Le « h » de « hour » ne se prononce pas → <b>an</b> hour.'],
 ['Pluriel de « baby » :',['babys','babies','babyes'],1,'Consonne + y → <b>ies</b>.'],['Pluriel de « man » :',['mans','mens','men'],2,'Pluriel irrégulier : <b>men</b>.']]},
{id:'simple',emoji:'⏰',titre:'Présent simple',niv:'A1',rappel:[
 'Pour les <b>habitudes</b> et les faits : I work, you work, we work… mais <b>he / she / it works</b> (+ s).',
 'Négation : <b>don’t</b> / <b>doesn’t</b> + verbe de base (she doesn’t work).','Question : <b>Do</b> / <b>Does</b> + sujet + verbe de base ? (Does she work ?)'],
 qs:[['He ___ football on Sunday.',['play','plays','playing'],1,'he → verbe + <b>s</b>.'],['They ___ coffee.',['doesn’t like','don’t like','not like'],1,'they → <b>don’t</b> + verbe de base.'],['___ she speak French ?',['Do','Does','Is'],1,'she → <b>Does</b>.'],
 ['My cat ___ milk.',['drink','drinks','drinking'],1,'« My cat » = it → <b>drinks</b>.'],['She doesn’t ___ meat.',['eats','eat','eating'],1,'Après doesn’t, le verbe reste à la forme de base : <b>eat</b>.'],['We ___ at 8 o’clock.',['start','starts','starting'],0,'we → pas de s : <b>start</b>.'],
 ['___ they live here ?',['Do','Does','Are'],0,'they → <b>Do</b>.'],['He ___ to work by bus.',['go','goes','going'],1,'he → <b>goes</b> (go + es).']]},
{id:'cont',emoji:'🏃',titre:'Présent simple ou continu',niv:'A1',rappel:[
 '<b>Continu</b> = ce qui se passe maintenant : <b>am / is / are + verbe-ing</b> (I am reading).',
 '<b>Simple</b> = habitudes (I read every day).','Mots-clés : now, at the moment, today → continu · always, every day, usually → simple.'],
 qs:[['Look ! It ___ .',['rains','is raining','rain'],1,'« Look ! » = maintenant → <b>is raining</b>.'],['I ___ to school every day.',['walk','am walking','walks'],0,'« every day » = habitude → présent simple.'],['She ___ a book at the moment.',['reads','is reading','read'],1,'« at the moment » → continu.'],
 ['They usually ___ at 7.',['get up','are getting up','gets up'],0,'« usually » = habitude → présent simple, they → pas de s.'],['Be quiet ! The baby ___ .',['sleeps','is sleeping','sleep'],1,'Action en cours → <b>is sleeping</b>.'],['What ___ you doing now ?',['do','are','is'],1,'Continu : <b>are</b> you doing.'],
 ['He ___ TV every evening.',['watches','is watching','watch'],0,'« every evening » = habitude → <b>watches</b>.'],['We ___ lunch right now.',['have','are having','has'],1,'« right now » → <b>are having</b>.']]},
{id:'passe',emoji:'⏪',titre:'Le passé simple',niv:'A2',rappel:[
 'Réguliers : verbe + <b>ed</b> (walked, played). Irréguliers à connaître : went, saw, ate…','Être : <b>was</b> (I, he, she, it) / <b>were</b> (you, we, they).',
 'Négation : <b>didn’t</b> + verbe de base. Question : <b>Did</b> + sujet + verbe de base ?','Mots-clés : yesterday, last week, two days ago.'],
 qs:[['Yesterday I ___ a film.',['see','saw','seen'],1,'Passé de see : <b>saw</b>.'],['She ___ to Paris last year.',['go','goes','went'],2,'Passé de go : <b>went</b>.'],['Did you ___ the book ?',['finish','finished','finishing'],0,'Après « did », verbe de base : <b>finish</b>.'],
 ['They ___ happy yesterday.',['was','were','are'],1,'they → <b>were</b>.'],['I didn’t ___ him.',['meet','met','meeting'],0,'Après « didn’t », verbe de base : <b>meet</b>.'],['We ___ football two days ago.',['played','play','playing'],0,'« ago » → passé : <b>played</b>.'],
 ['___ he call you ?',['Does','Did','Do'],1,'Passé → <b>Did</b> he call you ?'],['He ___ his keys last night.',['lose','lost','losed'],1,'Passé irrégulier de lose : <b>lost</b>.']]},
{id:'there',emoji:'🧺',titre:'There is / There are, some / any',niv:'A1',rappel:[
 '<b>There is</b> + singulier ou indénombrable · <b>There are</b> + pluriel.','Phrase affirmative : <b>some</b> (There are some apples).',
 'Négation et question : <b>any</b> (There aren’t any apples · Is there any milk ?).'],
 qs:[['___ a cat in the garden.',['There is','There are','They are'],0,'Un seul chat → <b>There is</b>.'],['___ two books on the table.',['There is','There are','It is'],1,'Pluriel → <b>There are</b>.'],['There aren’t ___ chairs.',['some','any','a'],1,'Négation → <b>any</b>.'],
 ['Is there ___ milk ?',['some','any','many'],1,'Question → <b>any</b>.'],['I have ___ friends in London.',['any','some','a'],1,'Phrase affirmative → <b>some</b>.'],['___ there a bank near here ?',['Is','Are','Do'],0,'Singulier → <b>Is</b> there… ?'],
 ['There isn’t ___ sugar.',['some','any','an'],1,'Négation → <b>any</b>.'],['Are there ___ students in the room ?',['a','any','an'],1,'Question au pluriel → <b>any</b>.']]},
{id:'comp',emoji:'📏',titre:'Comparatifs et superlatifs',niv:'A2',rappel:[
 'Mot court : tall → <b>taller</b> → <b>the tallest</b>. Mot long : <b>more</b> beautiful → <b>the most</b> beautiful.',
 'Irréguliers : good → <b>better</b> → <b>the best</b> · bad → <b>worse</b> → <b>the worst</b>.','Après un comparatif on met <b>than</b> (taller than me).'],
 qs:[['My brother is ___ than me.',['tall','taller','tallest'],1,'Comparatif + than : <b>taller</b>.'],['This is the ___ film.',['good','better','best'],2,'Superlatif de good : <b>best</b>.'],['She is ___ than her sister.',['more intelligent','intelligenter','most intelligent'],0,'Mot long → <b>more intelligent</b>.'],
 ['Today is ___ than yesterday.',['hotter','more hot','hottest'],0,'hot → <b>hotter</b> (on double le t).'],['It’s the ___ day of the year.',['long','longer','longest'],2,'« the … of » → superlatif : <b>longest</b>.'],['This book is ___ than that one.',['more interesting','interestinger','most interesting'],0,'Mot long → <b>more interesting</b>.'],
 ['Your English is ___ now.',['good','better','best'],1,'Comparatif de good : <b>better</b>.'],['He is the ___ person I know.',['more kind','kindest','kinder'],1,'Mot court + « the » → <b>kindest</b>.']]},
{id:'prep',emoji:'📍',titre:'In / on / at',niv:'A1',rappel:[
 'Temps : <b>at</b> + heure (at 5 pm, at night) · <b>on</b> + jour ou date (on Monday, on 3 May) · <b>in</b> + mois, saison, année (in July, in 2026, in the morning).',
 'Lieu : <b>at</b> = un point (at home, at school) · <b>on</b> = une surface (on the table) · <b>in</b> = dans un espace (in Paris, in the room).'],
 qs:[['See you ___ Monday.',['in','on','at'],1,'Jour → <b>on</b>.'],['The meeting is ___ 3 o’clock.',['in','on','at'],2,'Heure → <b>at</b>.'],['I was born ___ July.',['in','on','at'],0,'Mois → <b>in</b>.'],
 ['She lives ___ Paris.',['in','on','at'],0,'Ville → <b>in</b>.'],['The book is ___ the table.',['in','on','at'],1,'Surface → <b>on</b>.'],['I get up ___ the morning.',['in','on','at'],0,'« in the morning ».'],
 ['He is ___ home.',['in','on','at'],2,'« at home » (expression).'],['My birthday is ___ 12 March.',['in','on','at'],1,'Date précise → <b>on</b>.']]},
{id:'modaux',emoji:'💪',titre:'Can / must / should',niv:'A2',rappel:[
 '<b>can</b> = pouvoir, savoir (I can swim) · <b>must</b> = devoir, obligation forte · <b>should</b> = devrait, conseil.',
 'Après un modal : verbe de base, <b>sans -s ni to</b>.','Négation : <b>can’t</b>, <b>mustn’t</b> (interdit), <b>shouldn’t</b>.'],
 qs:[['She can ___ the piano.',['plays','play','to play'],1,'Après can : verbe de base, <b>play</b>.'],['You ___ smoke here : it’s forbidden.',['mustn’t','don’t have','shouldn’t'],0,'Interdit → <b>mustn’t</b>.'],['You look tired. You ___ rest.',['should','can','mustn’t'],0,'Conseil → <b>should</b>.'],
 ['___ you swim ?',['Do','Can','Are'],1,'« Can you swim ? »'],['He ___ speak three languages.',['can','cans','can to'],0,'Can ne prend jamais de -s.'],['I ___ see anything. It’s dark.',['can’t','don’t can','not can'],0,'Négation de can : <b>can’t</b>.'],
 ['You ___ do your homework : it’s a good idea.',['should','shoulds','to should'],0,'Conseil → <b>should</b>, sans -s.'],['Students ___ wear a uniform : it’s the rule.',['must','musts','must to'],0,'Obligation → <b>must</b>, sans -s ni to.']]},
{id:'futur',emoji:'🔮',titre:'Le futur : will / going to',niv:'A2',rappel:[
 '<b>going to</b> = projet ou chose qu’on voit venir (I’m going to visit Rome).','<b>will</b> = décision sur le moment, prédiction, promesse (I’ll help you !).','Forme : <b>will + verbe de base</b> · négation : <b>won’t</b>.'],
 qs:[['Look at those clouds ! It ___ rain.',['will','is going to','goes'],1,'On voit des nuages : <b>is going to</b>.'],['The phone is ringing. I ___ answer it.',['will','am going to','answered'],0,'Décision sur le moment → <b>will</b>.'],['We ___ visit Rome : we’ve booked the tickets.',['will','are going to','visit'],1,'Projet déjà prévu → <b>are going to</b>.'],
 ['I promise I ___ tell anyone.',['won’t','am not going','don’t'],0,'Promesse → <b>won’t</b>.'],['I think it ___ be sunny tomorrow.',['will','going','does'],0,'Prédiction → <b>will</b>.'],['Tomorrow he ___ his friends.',['is going to see','going to see','will sees'],0,'be + going to + verbe : <b>is going to see</b>.'],
 ['She ___ be a doctor one day, I’m sure.',['will','wills','is will'],0,'will ne prend jamais de -s.'],['___ you help me, please ?',['Will','Are','Do'],0,'Demande → <b>Will</b> you… ?']]},
{id:'perfect',emoji:'✅',titre:'Present perfect',niv:'B1',rappel:[
 '<b>have / has + participe passé</b> : expérience ou résultat présent (I have seen it).','<b>for</b> + durée (for ten years) · <b>since</b> + point de départ (since 2015).',
 'Mots-clés : ever, never, already, yet. Jamais avec une date passée précise (yesterday) : là on utilise le passé simple.'],
 qs:[['I have never ___ sushi.',['ate','eaten','eat'],1,'have + participe passé : <b>eaten</b>.'],['She ___ lived here for ten years.',['have','has','is'],1,'she → <b>has</b>.'],['We’ve known each other ___ 2015.',['for','since','ago'],1,'Point de départ → <b>since</b>.'],
 ['He has worked here ___ three years.',['for','since','from'],0,'Durée → <b>for</b>.'],['Have you ___ been to London ?',['ever','already','last'],0,'Question d’expérience → <b>ever</b>.'],['I ___ finished my homework yet.',['haven’t','didn’t','am not'],0,'« yet » + négation → <b>haven’t</b>.'],
 ['They ___ to Spain twice.',['have been','went','go'],0,'Expérience → <b>have been</b>.'],['Quelle phrase est correcte ?',['I have seen him yesterday.','I saw him yesterday.','I see him yesterday.'],1,'« yesterday » = date précise → passé simple : <b>I saw him</b>.']]}
];
