/* Anglais — expressions utiles, dialogues à écouter, prononciation. */
const EXPR=[
{id:'resto',emoji:'🍽️',titre:'Au restaurant',niv:'A1',items:[
 ['Could I see the menu, please?','Puis-je voir la carte, s’il vous plaît ?'],['I’d like the soup, please.','Je voudrais la soupe, s’il vous plaît.'],['What do you recommend?','Que recommandez-vous ?'],['Is this dish vegetarian?','Ce plat est-il végétarien ?'],
 ['Could we have the bill, please?','L’addition, s’il vous plaît ?'],['Do you accept cards?','Acceptez-vous les cartes ?'],['I have an allergy to nuts.','Je suis allergique aux noix.'],['A table for two, please.','Une table pour deux, s’il vous plaît.']]},
{id:'tel',emoji:'📞',titre:'Appeler une entreprise',niv:'A2',items:[
 ['Hello, this is Julien speaking.','Allô, ici Julien.'],['Could I speak to Mr Smith?','Puis-je parler à M. Smith ?'],['Hold on, please.','Ne quittez pas, s’il vous plaît.'],['I’m sorry, he’s not available.','Désolé, il n’est pas disponible.'],
 ['Can I take a message?','Puis-je prendre un message ?'],['Could you repeat that, please?','Pouvez-vous répéter, s’il vous plaît ?'],['I’ll call you back later.','Je vous rappellerai plus tard.'],['You have the wrong number.','Vous vous êtes trompé de numéro.']]},
{id:'dir',emoji:'🧭',titre:'Demander son chemin',niv:'A1',items:[
 ['Excuse me, where is the station?','Excusez-moi, où est la gare ?'],['Turn left at the traffic lights.','Tournez à gauche aux feux.'],['Go straight ahead.','Allez tout droit.'],['It’s on the right.','C’est sur la droite.'],
 ['How far is it from here?','C’est à quelle distance d’ici ?'],['Is it within walking distance?','Peut-on y aller à pied ?'],['I’m lost.','Je suis perdu.'],['Take the second street on the left.','Prenez la deuxième rue à gauche.']]},
{id:'voy',emoji:'✈️',titre:'Voyage et aéroport',niv:'A2',items:[
 ['Where is the check-in desk?','Où est le comptoir d’enregistrement ?'],['My flight is delayed.','Mon vol est retardé.'],['Here is my passport.','Voici mon passeport.'],['I have nothing to declare.','Je n’ai rien à déclarer.'],
 ['Which gate is it?','C’est quelle porte ?'],['I’ve lost my luggage.','J’ai perdu mes bagages.'],['One ticket to London, please.','Un billet pour Londres, s’il vous plaît.'],['What time does the train leave?','À quelle heure part le train ?']]},
{id:'hotel',emoji:'🏨',titre:'À l’hôtel',niv:'A2',items:[
 ['I have a reservation under the name Martin.','J’ai une réservation au nom de Martin.'],['Is breakfast included?','Le petit-déjeuner est-il compris ?'],['What time is check-out?','À quelle heure faut-il libérer la chambre ?'],['The air conditioning doesn’t work.','La climatisation ne marche pas.'],
 ['Could I have an extra towel?','Puis-je avoir une serviette en plus ?'],['Is there Wi-Fi in the room?','Y a-t-il le Wi-Fi dans la chambre ?'],['I’d like a double room for two nights.','Je voudrais une chambre double pour deux nuits.'],['Can you call me a taxi?','Pouvez-vous m’appeler un taxi ?']]},
{id:'shop',emoji:'🛍️',titre:'Faire les courses',niv:'A1',items:[
 ['How much is this?','Combien ça coûte ?'],['Do you have it in a larger size?','L’avez-vous en plus grand ?'],['Can I try it on?','Puis-je l’essayer ?'],['It’s too expensive.','C’est trop cher.'],
 ['I’m just looking, thanks.','Je regarde seulement, merci.'],['Where are the fitting rooms?','Où sont les cabines d’essayage ?'],['I’ll take it.','Je le prends.'],['Can I get a refund?','Puis-je être remboursé ?']]},
{id:'sante',emoji:'💊',titre:'Santé et pharmacie',niv:'A2',items:[
 ['I don’t feel well.','Je ne me sens pas bien.'],['I have a headache.','J’ai mal à la tête.'],['I need to see a doctor.','J’ai besoin de voir un médecin.'],['Do you have something for a cough?','Avez-vous quelque chose contre la toux ?'],
 ['It hurts here.','J’ai mal ici.'],['I’m allergic to penicillin.','Je suis allergique à la pénicilline.'],['How often should I take it?','À quelle fréquence dois-je le prendre ?'],['Call an ambulance, please!','Appelez une ambulance, s’il vous plaît !']]},
{id:'social',emoji:'🤝',titre:'Faire connaissance',niv:'A1',items:[
 ['Nice to meet you.','Enchanté.'],['Where are you from?','D’où venez-vous ?'],['What do you do for a living?','Que faites-vous dans la vie ?'],['I’m here on holiday.','Je suis ici en vacances.'],
 ['Do you speak French?','Parlez-vous français ?'],['I don’t understand. Could you speak more slowly?','Je ne comprends pas. Pourriez-vous parler plus lentement ?'],['How long have you lived here?','Depuis combien de temps habitez-vous ici ?'],['See you soon!','À bientôt !']]}
].map(t=>({id:t.id,emoji:t.emoji,titre:t.titre,niv:t.niv,items:t.items.map((x,i)=>({id:t.id+i,en:x[0],fr:x[1]}))}));

/* dialogues : lignes [qui, texte], questions [question, [choix], index de la bonne réponse, explication] */
const DIAL=[
{id:'cafe',emoji:'☕',titre:'Au café',niv:'A1',lines:[['Waiter','Good morning! What would you like?'],['Anna','A coffee with milk, please.'],['Waiter','Large or small?'],['Anna','Small, please. And a croissant.'],['Waiter','That’s three euros fifty.'],['Anna','Here you are. Thank you!']],
 fr:'Le serveur prend la commande d’Anna : un petit café au lait et un croissant, pour 3,50 €.',
 qs:[['Qu’est-ce qu’Anna commande ?',['Un café au lait et un croissant','Un thé et un croissant','Un café noir et un gâteau'],0,'« A coffee with milk… and a croissant ».'],['Quelle taille de café ?',['Grand','Petit','Moyen'],1,'« Small, please ».'],['Combien paie-t-elle ?',['3 euros 50','5 euros','2 euros 30'],0,'« Three euros fifty ».']]},
{id:'cine',emoji:'🎬',titre:'Rendez-vous au cinéma',niv:'A1',lines:[['Tom','Hi Lisa, do you want to go to the cinema on Saturday?'],['Lisa','Yes, great idea! What time?'],['Tom','The film starts at eight o’clock.'],['Lisa','Perfect. Let’s meet at seven thirty in front of the cinema.'],['Tom','OK, see you on Saturday!']],
 fr:'Tom invite Lisa au cinéma samedi. Le film commence à 20 h, ils se retrouvent à 19 h 30 devant le cinéma.',
 qs:[['Quel jour vont-ils au cinéma ?',['Samedi','Dimanche','Vendredi'],0,'« on Saturday ».'],['À quelle heure commence le film ?',['19 h 30','20 h','18 h'],1,'« at eight o’clock » = 20 h.'],['Où se retrouvent-ils ?',['Devant le cinéma','Au restaurant','Chez Lisa'],0,'« in front of the cinema ».']]},
{id:'gare',emoji:'🚆',titre:'À la gare',niv:'A2',lines:[['Traveller','Excuse me, what time is the next train to Manchester?'],['Clerk','There is one at ten past two, from platform four.'],['Traveller','How much is a return ticket?'],['Clerk','It’s twenty-five pounds.'],['Traveller','Can I pay by card?'],['Clerk','Of course. Please insert your card.']],
 fr:'Le voyageur achète un billet aller-retour pour Manchester (25 £), train de 14 h 10, quai 4, payé par carte.',
 qs:[['Où va le voyageur ?',['À Manchester','À Londres','À Liverpool'],0,'« to Manchester ».'],['De quel quai part le train ?',['Quai 2','Quai 4','Quai 10'],1,'« platform four ».'],['Quel billet veut-il ?',['Un aller simple','Un aller-retour','Un abonnement'],1,'« return ticket » = aller-retour.'],['Comment paie-t-il ?',['Par carte','En espèces','Par chèque'],0,'« Can I pay by card ? » — « Of course ».']]},
{id:'medecin',emoji:'🩺',titre:'Chez le médecin',niv:'A2',lines:[['Doctor','What seems to be the problem?'],['Patient','I have a sore throat and a fever since yesterday.'],['Doctor','Let me check your temperature. Yes, you have a fever.'],['Doctor','You should rest and drink a lot of water.'],['Patient','Do I need any medicine?'],['Doctor','Take these tablets twice a day for five days.']],
 fr:'Le patient a mal à la gorge et de la fièvre depuis hier. Le médecin conseille du repos, de l’eau et des comprimés deux fois par jour pendant cinq jours.',
 qs:[['Depuis quand a-t-il des symptômes ?',['Depuis hier','Depuis une semaine','Depuis ce matin'],0,'« since yesterday ».'],['Que conseille le médecin en plus des comprimés ?',['Se reposer et boire beaucoup d’eau','Faire du sport','Manger beaucoup'],0,'« rest and drink a lot of water ».'],['Combien de fois par jour prendre les comprimés ?',['Une fois','Deux fois','Trois fois'],1,'« twice a day ».'],['Pendant combien de jours ?',['3 jours','5 jours','10 jours'],1,'« for five days ».']]},
{id:'veste',emoji:'🧥',titre:'Acheter une veste',niv:'A1',lines:[['Assistant','Can I help you?'],['Customer','Yes, I’m looking for a blue jacket.'],['Assistant','What size are you?'],['Customer','Medium. Can I try it on?'],['Assistant','Of course. The fitting rooms are over there.']],
 fr:'Un client cherche une veste bleue en taille moyenne et va l’essayer dans les cabines.',
 qs:[['Que cherche le client ?',['Une veste bleue','Un pantalon noir','Des chaussures'],0,'« a blue jacket ».'],['Quelle taille ?',['Petite','Moyenne','Grande'],1,'« Medium ».'],['Que veut-il faire ?',['L’essayer','L’offrir','La rendre'],0,'« Can I try it on ? ».']]},
{id:'pluie',emoji:'🌧️',titre:'Une journée de pluie',niv:'A2',lines:[['Emma','What’s the weather like today?'],['Paul','It’s raining and it’s very windy.'],['Emma','Oh no! I wanted to go to the beach.'],['Paul','Why don’t we visit the museum instead?'],['Emma','Good idea. I’ll take my umbrella.']],
 fr:'Il pleut et il y a du vent. Au lieu de la plage, Paul propose le musée. Emma prend son parapluie.',
 qs:[['Quel temps fait-il ?',['Pluie et vent','Grand soleil','Neige'],0,'« raining… windy ».'],['Que voulait faire Emma ?',['Aller à la plage','Faire un pique-nique','Faire une randonnée'],0,'« go to the beach ».'],['Que propose Paul ?',['Visiter le musée','Aller au cinéma','Rester à la maison'],0,'« visit the museum ».'],['Que prend Emma ?',['Son parapluie','Son manteau','Ses lunettes'],0,'« my umbrella ».']]},
{id:'bureau',emoji:'💼',titre:'Au travail',niv:'B1',lines:[['Boss','Sarah, did you finish the report?'],['Sarah','Almost. I need one more hour to check the figures.'],['Boss','The client is coming at three, so please send it before lunch.'],['Sarah','No problem. I’ll email it to you at noon.'],['Boss','Thank you. And please book a meeting room for the afternoon.']],
 fr:'Le rapport est presque fini ; Sarah l’enverra à midi. Le client arrive à 15 h et il faut réserver une salle de réunion.',
 qs:[['Où en est le rapport ?',['Presque fini','Pas commencé','Déjà envoyé'],0,'« Almost ».'],['Quand arrive le client ?',['À 15 h','À midi','À 13 h'],0,'« at three ».'],['Que doit réserver Sarah ?',['Une salle de réunion','Un restaurant','Un billet de train'],0,'« a meeting room ».'],['Quand enverra-t-elle le rapport ?',['À midi','Ce soir','Demain'],0,'« at noon ».']]},
{id:'hotelD',emoji:'🛎️',titre:'À la réception de l’hôtel',niv:'B1',lines:[['Receptionist','Good evening. How can I help you?'],['Guest','I booked a room for three nights, under the name Garcia.'],['Receptionist','Yes, a double room with a sea view. Breakfast is included.'],['Guest','Great. What time is breakfast?'],['Receptionist','From seven to ten, on the first floor.'],['Guest','And is there a lift?'],['Receptionist','Yes, it’s next to the stairs.']],
 fr:'Le client a réservé trois nuits, chambre double vue mer. Petit-déjeuner de 7 h à 10 h au premier étage ; l’ascenseur est à côté des escaliers.',
 qs:[['Combien de nuits ?',['Trois','Deux','Cinq'],0,'« three nights ».'],['Quelle vue a la chambre ?',['La mer','La montagne','Le jardin'],0,'« a sea view ».'],['À quelles heures est le petit-déjeuner ?',['7 h – 10 h','8 h – 11 h','6 h – 9 h'],0,'« From seven to ten ».'],['Où est l’ascenseur ?',['À côté des escaliers','Au rez-de-chaussée','Au fond du couloir'],0,'« next to the stairs ».']]}
];

/* prononciation : paires de sons proches (on entend un mot, on choisit lequel) */
const PRON=[
{id:'i',emoji:'👂',titre:'ship / sheep',tip:'« i » court (ship, bit) ou long (sheep, beat) : la durée change le mot.',pairs:[['ship','sheep'],['bit','beat'],['sit','seat'],['live','leave'],['fill','feel'],['hit','heat']]},
{id:'u',emoji:'👂',titre:'full / fool',tip:'« u » court (full, pull) ou long « ou » (fool, pool).',pairs:[['full','fool'],['pull','pool'],['wood','wooed'],['foot','food']]},
{id:'a',emoji:'👂',titre:'cat / cut',tip:'« a » ouvert (cat) ou « eu » court (cut).',pairs:[['cat','cut'],['hat','hut'],['bag','bug'],['ran','run'],['match','much'],['lack','luck']]},
{id:'e',emoji:'👂',titre:'bad / bed',tip:'« a » très ouvert (bad) ou « è » (bed).',pairs:[['bad','bed'],['man','men'],['pan','pen'],['sat','set'],['bat','bet'],['land','lend']]},
{id:'th',emoji:'👂',titre:'three / tree · think / sink',tip:'« th » : langue entre les dents (three), pas comme un « t » ou un « s ».',pairs:[['three','tree'],['think','sink'],['thin','tin'],['thanks','tanks'],['three','free'],['mouth','mouse']]},
{id:'rl',emoji:'👂',titre:'light / right',tip:'« l » : langue contre les dents du haut ; « r » : langue en arrière, sans la toucher.',pairs:[['light','right'],['lock','rock'],['low','row'],['long','wrong'],['glass','grass'],['collect','correct']]},
{id:'vb',emoji:'👂',titre:'very / berry',tip:'« v » : dents sur la lèvre du bas ; « b » : lèvres jointes.',pairs:[['very','berry'],['vest','best'],['vote','boat'],['van','ban'],['vase','base'],['curve','curb']]},
{id:'or',emoji:'👂',titre:'work / walk',tip:'« wor » = « eur » (work, turn) ; « wal » = « o » (walk, short).',pairs:[['work','walk'],['turn','torn'],['shirt','short'],['fur','for']]},
{id:'sz',emoji:'👂',titre:'price / prize',tip:'Fin en « s » (price, ice) ou en « z » (prize, eyes).',pairs:[['price','prize'],['ice','eyes'],['face','phase'],['peace','peas']]},
{id:'chsh',emoji:'👂',titre:'chair / share',tip:'« ch » (tch) ou « sh » (ch français).',pairs:[['chair','share'],['cheap','sheep'],['watch','wash'],['chip','ship'],['choose','shoes']]}
];
/* mots piégeux : on lit le mot, on choisit sa prononciation (écrite à la française) */
const PIEGE=[
 ['Wednesday',['ouènzdé','ouèdnesdé','ouèdnesdèï'],0,'Le « d » ne se prononce pas : Wenz-day.'],
 ['comfortable',['« comme-for-tâbeul » (4 syllabes)','« komf-teubeul » (3 syllabes)','« comfor-tabeul » (4 syllabes)'],1,'On avale des syllabes : komf-ter-bl.'],
 ['vegetable',['« vèdj-teubeul »','« végétabeul »','« vègue-tâbeul »'],0,'3 syllabes : vèdj-ta-bl.'],
 ['February',['« fébrouèri »','« fèbrouèri »','« fèbouari »'],1,'Le premier « r » se prononce : fèb-rou-èri.'],
 ['island',['« isseulande »','« aïleunde »','« aïsseulande »'],1,'Le « s » est muet : aï-leund.'],
 ['knife',['« knaïf »','« naïf »','« kenife »'],1,'Le « k » est muet : naïf.'],
 ['receipt',['« rissit »','« rissèpt »','« rissipt »'],0,'Le « p » est muet : ri-sit.'],
 ['honest',['« honnest »','« onist »','« hounist »'],1,'Le « h » est muet : o-nist.'],
 ['through',['« throu »','« throuf »','« thro »'],0,'« ough » se lit « ou » ici : throu.'],
 ['sandwich',['« sandouitch »','« sannwidj »','« sandwiche »'],1,'Le « d » disparaît : sann-widj.']
];
