"use strict";
/* ---------- Data ---------- */
const WORDS_EN = `
a as ask asks add adds all ad dad dads fad fads fall falls flag flags flask gas glad glass had half hall halls has hash
jag lad lads lag lash sad salad salads shall slag flash dash gash ash sash gall alas
aid aide file fed feed led lid lids kid kids side slide hide idea ideas lake like liked ideal sale safe desk desks field
see seed said skill kill fill hill hills jail else head heads deal heal heel leaf life likes deed fake sea lease skies
red read rise ride rule sure sugar fuel full hurl dark hard glue due fur use user urge shrug rude lure rush free fresh
hire desire real rear hear dear fear rider ruler sudden hula
the that this they today start try truth stay yet yes tired height light right sight tight these their there eight
great shirt style duty gift fight thirst trust tree three street test tea year easy day stray yard
water work power quiet quote people paper sweet word world show slow low hope top put past soup quest query equip
square proper sport report swift would should wait way away pool two wheel follow pretty sweater spot shop stop
come came much music move voice very cover clock magic camera metal comma cool care face place space movie memory
simple office camp cave clever climate
and an any can man men new now not no one on in into find kind mind name never number open own run sun fun win wind
window be but by big book both bring brown black blue job jump box fox next six mix tax extra exact zoo zone zero size
lazy maze quiz jazz about above after again also always animal answer around because before begin being below best
better between bird body boy brother build busy buy call change child children city close cloud cold color country
course cut different does dog door down draw dream during early earth eat end enough even evening every example eye
family far farm father feel few fire fish five floor fly food foot form found four friend from game garden girl give
good grow hand happy have help here high home horse hour house how important just keep king know land large last late
laugh learn leave left letter line list listen little live long look love made make many map mark may mean might mile
minute money month more morning most mother mountain mouth must near need night north note nothing notice ocean off
often old only order other our out over page paint part party pass pay picture piece plan plant play point poor press
problem pull question quick quickly rain reach ready remember rest river road rock room round sail same school second
seem sentence set several shape short sing sister sit sleep small snow some song soon sound south speak special spell
spring stand star step still stone story strong study such summer table take talk teach team tell than thank thing
think those though thought through time together told took toward town travel turn under until upon walk want warm
watch weather week well went were west what when where which while white who whole why wild will winter with without
woman wonder wood write wrong young your
`;

const SENTENCES_EN = [
  "A small fox jumped over the quiet garden wall before sunrise.",
  "Practice a little every day and your fingers will learn the way.",
  "The old lighthouse blinked twice as the fishing boats came home.",
  "Keep your eyes on the screen and let your hands find the keys.",
  "She packed six jars of honey, a map, and a very warm blanket.",
  "Bright kites danced above the hill while the wind sang softly.",
  "Good typing is calm, steady, and accurate before it is fast.",
  "The baker sold forty loaves of bread by nine in the morning.",
  "We followed the river north until the forest opened into a meadow.",
  "Every expert was once a beginner who refused to give up.",
  "Jazz music drifted from the cafe as the city lights turned on.",
  "Quick thinking saved the picnic when the clouds rolled in.",
  "His notebook was full of sketches, puzzles, and secret codes.",
  "The train left the station at exactly half past seven.",
  "Rest your fingers lightly on the home row and breathe.",
  "A curious owl watched the campers zip their tents for the night.",
  "Twelve brave sailors mapped the coast in a single summer.",
  "Fresh snow muffled every sound in the sleepy mountain village."
];

/* ---------- Practice languages ---------- */
const LANGS = {
  en:{name:'English', words:WORDS_EN, sentences:SENTENCES_EN,
    placement:"a sad lad asks dad; all fall. the quick brown fox jumps over the lazy dog. pack my box with five dozen jugs of jam and/or honey. Jim quickly realized the bright gowns were expensive. Call 555 0192 before 4:30 on May 27, okay?"},
  es:{name:'Español', words:`
casa perro gato agua sol luna mar cielo tierra árbol flor libro mesa silla puerta ventana calle ciudad pueblo país mundo
vida tiempo día noche tarde mañana semana año hora minuto amigo amiga familia padre madre hijo hija hermano hermana niño
niña hombre mujer gente persona trabajo escuela clase maestro comida pan leche café fruta manzana naranja verde rojo azul
blanco negro amarillo grande pequeño nuevo viejo bueno malo alto bajo largo corto rápido lento feliz triste fácil difícil
cerca lejos aquí allí ahora siempre nunca también muy mucho poco más menos bien mal sí no hola gracias adiós ser estar
tener hacer ir venir ver mirar decir hablar comer beber vivir leer escribir jugar correr caminar abrir cerrar pensar
querer poder saber conocer dar llevar buscar encontrar llegar salir entrar volver dormir trabajar estudiar aprender viajar
comprar pagar cantar bailar nadar música canción color nombre número palabra pregunta respuesta idea historia viaje camino
coche tren avión barco playa montaña río bosque campo jardín invierno verano otoño primavera lluvia nieve viento fuego luz
ojo mano pie cabeza corazón boca nariz pelo cuerpo ropa zapato camisa dinero precio tienda mercado plaza parque hospital
médico iglesia fiesta regalo juego equipo partido ganar perder fuerte suave caliente frío limpio sucio lleno vacío primero
último junto solo otro mismo cada todo nada algo alguien nadie donde cuando como porque pero aunque entre hasta desde
sobre contra sin con para según durante dentro fuera arriba abajo hoy ayer pronto lado fin
abuelo abuela tío tía primo prima vecino vecina policía cocina baño cama sofá espejo vaso plato cuchara tenedor cuchillo
botella caja bolsa llave reloj teléfono carta papel lápiz foto película programa noticia periódico revista mapa isla lago
valle desierto piedra arena hierba hoja rama raíz semilla animal pájaro pez caballo vaca cerdo oveja pollo ratón conejo oso
lobo león tigre mono serpiente abeja mariposa hormiga queso huevo carne arroz sopa ensalada azúcar sal aceite vino zumo
galleta pastel helado chocolate desayuno almuerzo cena lunes martes miércoles jueves viernes sábado domingo uno dos tres
cuatro cinco seis siete ocho nueve diez cien mil lugar sitio parte forma manera razón verdad mentira problema solución
ayuda error suerte miedo amor sueño deseo esperanza paz guerra fuerza salud dolor risa silencio ruido voz sonido olor sabor
mente recuerdo futuro pasado presente principio final orden cambio ejemplo diferencia acuerdo decisión elección
experiencia ciencia arte cultura idioma lengua gobierno ley derecho libertad sociedad empresa negocio oficina reunión
proyecto plan meta éxito esfuerzo sueldo cuenta banco tarjeta compra venta cliente producto servicio calidad tamaño peso
altura distancia velocidad clima mes siglo momento vez segundo temprano todavía ya quizás casi bastante demasiado mejor
peor mayor menor joven rico pobre hermoso feo inteligente amable serio divertido aburrido cansado enfermo sano seguro
peligroso tranquilo abierto cerrado listo ocupado libre caro barato oscuro claro dulce salado amargo seco mojado duro
moderno antiguo famoso importante necesario posible útil
`, sentences:[
    "El perro duerme bajo la mesa de la cocina.",
    "Mañana vamos a la playa con toda la familia.",
    "Me gusta leer un buen libro antes de dormir.",
    "La niña pintó un sol amarillo en la pared.",
    "Practica un poco cada día y escribirás más rápido.",
    "El tren sale a las ocho de la mañana.",
    "Mis amigos cantaron y bailaron toda la noche.",
    "Hace frío, así que lleva una chaqueta.",
    "El río cruza el pueblo de norte a sur.",
    "¿Quieres un café o prefieres un té?",
    "Abre la ventana para que entre el aire fresco.",
    "Aprender algo nuevo siempre vale la pena.",
    "La tienda de la esquina vende fruta muy fresca.",
    "Los pájaros vuelan alto sobre el campo verde.",
    "Mantén los dedos sobre la fila central del teclado.",
  ], placement:"a la sala; dada la falla. El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja y/o heno. ¿Llamas al 555 0192 antes de las 4:30, el 27 de mayo?"},
  fr:{name:'Français', words:`
maison chat chien eau soleil lune mer ciel terre arbre fleur livre table chaise porte fenêtre rue ville village pays monde
vie temps jour nuit soir matin semaine année heure minute ami amie famille père mère fils fille frère enfant homme femme
gens personne travail école classe professeur repas pain lait café fruit pomme orange vert rouge bleu blanc noir jaune
grand petit nouveau vieux bon mauvais haut bas long court rapide lent heureux triste facile difficile près loin ici
maintenant toujours jamais aussi très beaucoup peu plus moins bien mal oui non bonjour merci être avoir faire aller venir
voir regarder dire parler manger boire vivre lire écrire jouer courir marcher ouvrir fermer penser vouloir pouvoir savoir
connaître donner porter chercher trouver arriver sortir entrer revenir dormir travailler étudier apprendre voyager acheter
payer chanter danser nager musique chanson couleur nom nombre mot question réponse idée histoire voyage chemin voiture
train avion bateau plage montagne rivière forêt champ jardin hiver été automne printemps pluie neige vent feu lumière main
pied tête bouche nez cheveux corps vêtement chaussure chemise argent prix magasin marché place parc hôpital médecin église
fête cadeau jeu équipe match gagner perdre fort doux chaud froid propre sale plein vide premier dernier seul autre même
chaque tout rien quelque où quand comme mais entre depuis sur sous contre sans avec pour pendant dans dehors garçon leçon
aujourd hier bientôt côté fin
oncle tante cousin cousine voisin voisine police cuisine lit canapé miroir verre assiette cuillère fourchette couteau
bouteille boîte sac clé montre téléphone lettre papier crayon stylo photo film journal revue carte île lac vallée désert
pierre sable herbe feuille branche racine graine animal oiseau poisson cheval vache cochon mouton poulet souris lapin ours
loup lion tigre singe serpent abeille papillon fourmi fromage viande riz soupe salade sucre sel huile vin jus biscuit
gâteau glace chocolat déjeuner dîner lundi mardi mercredi jeudi vendredi samedi dimanche deux trois quatre cinq six sept
huit neuf dix cent mille moitié lieu endroit partie forme façon raison vérité mensonge problème solution aide erreur
chance peur amour rêve désir espoir paix guerre force santé maladie douleur rire silence bruit voix cri son odeur goût vue
esprit souvenir avenir passé présent début ordre changement exemple différence accord décision choix occasion expérience
science art culture langue gouvernement loi droit devoir liberté société entreprise affaire bureau réunion projet but
succès échec effort carrière salaire compte banque achat vente client produit service qualité quantité taille poids
hauteur distance vitesse température climat saison mois siècle moment instant fois seconde tôt tard encore déjà presque
assez trop autant meilleur pire jeune riche pauvre joli beau laid intelligent gentil sérieux drôle ennuyeux fatigué malade
sûr dangereux calme nerveux ouvert fermé prêt occupé libre cher sombre clair sucré salé amer sec dur moderne ancien
célèbre important nécessaire possible impossible utile
`, sentences:[
    "Le chat dort sous la table de la cuisine.",
    "Demain, nous irons à la plage en famille.",
    "J'aime lire un bon livre avant de dormir.",
    "La petite fille a peint un soleil jaune sur le mur.",
    "Entraîne-toi un peu chaque jour et tu taperas plus vite.",
    "Le train part à huit heures du matin.",
    "Mes amis ont chanté et dansé toute la nuit.",
    "Il fait froid, alors prends une veste.",
    "La rivière traverse le village du nord au sud.",
    "Veux-tu un café ou préfères-tu un thé ?",
    "Ouvre la fenêtre pour laisser entrer l'air frais.",
    "Apprendre quelque chose de nouveau en vaut toujours la peine.",
    "Le magasin du coin vend des fruits très frais.",
    "Les oiseaux volent haut au-dessus des champs verts.",
    "Garde les doigts sur la rangée du milieu du clavier.",
  ], placement:"la salle; sa dalle. Portez ce vieux whisky au juge blond qui fume. Voyez le brick géant que j'examine près du wharf, et/ou la mer. Appelle le 555 0192 avant 16:30, le 27 mai, d'accord ?"},
  de:{name:'Deutsch', words:`
Haus Katze Hund Wasser Sonne Mond Meer Himmel Erde Baum Blume Buch Tisch Stuhl Tür Fenster Straße Stadt Dorf Land Welt
Leben Zeit Tag Nacht Abend Morgen Woche Jahr Stunde Minute Freund Freundin Familie Vater Mutter Sohn Tochter Bruder
Schwester Kind Mann Frau Leute Arbeit Schule Klasse Lehrer Essen Brot Milch Kaffee Obst Apfel grün rot blau weiß schwarz
gelb groß klein neu alt gut schlecht hoch tief lang kurz schnell langsam glücklich traurig leicht schwer nah weit hier
dort jetzt immer nie auch sehr viel wenig mehr gern ja nein hallo danke sein haben machen gehen kommen sehen schauen sagen
sprechen essen trinken leben lesen schreiben spielen laufen öffnen schließen denken wollen können wissen kennen geben
tragen suchen finden bleiben fahren schlafen arbeiten lernen reisen kaufen zahlen singen tanzen schwimmen Musik Lied Farbe
Name Zahl Wort Frage Antwort Idee Geschichte Reise Weg Auto Zug Flugzeug Schiff Strand Berg Fluss Wald Feld Garten Winter
Sommer Herbst Frühling Regen Schnee Wind Feuer Licht Auge Hand Fuß Kopf Herz Mund Nase Haar Körper Kleid Schuh Hemd Geld
Preis Laden Markt Platz Park Arzt Kirche Fest Geschenk Spiel Mannschaft gewinnen verlieren stark weich warm kalt sauber
voll leer erste letzte allein andere jeder alles nichts etwas jemand niemand wo wann wie warum aber oder und mit ohne für
gegen über unter zwischen nach vor bei seit durch heute morgen gestern bald fröhlich müde klug ruhig laut leise
Onkel Tante Nachbar Nachbarin Polizei Küche Bad Bett Sofa Spiegel Glas Teller Löffel Gabel Messer Flasche Kiste Tasche
Schlüssel Uhr Telefon Brief Papier Bleistift Stift Foto Film Nachricht Zeitung Karte Insel See Tal Wüste Stein Sand Gras
Blatt Ast Wurzel Tier Vogel Fisch Pferd Kuh Schwein Schaf Huhn Maus Hase Bär Wolf Löwe Tiger Affe Schlange Biene
Schmetterling Ameise Käse Ei Fleisch Reis Suppe Salat Zucker Salz Öl Wein Saft Keks Kuchen Eis Schokolade Frühstück
Mittagessen Abendessen Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag eins zwei drei vier fünf sechs sieben
acht neun zehn hundert tausend Hälfte Ort Teil Form Art Grund Wahrheit Lüge Problem Lösung Hilfe Fehler Glück Angst Liebe
Traum Wunsch Hoffnung Frieden Krieg Kraft Gesundheit Krankheit Schmerz Lachen Stille Lärm Stimme Ton Geruch Geschmack
Blick Erinnerung Zukunft Vergangenheit Gegenwart Anfang Ende Ordnung Beispiel Unterschied Entscheidung Wahl Gelegenheit
Erfahrung Wissen Wissenschaft Kunst Kultur Sprache Regierung Gesetz Recht Pflicht Freiheit Gesellschaft Firma Geschäft
Büro Treffen Projekt Plan Ziel Erfolg Mühe Beruf Gehalt Konto Bank Kauf Verkauf Kunde Produkt Dienst Qualität Menge
Größe Gewicht Höhe Entfernung Temperatur Klima Jahreszeit Monat Jahrhundert Moment Augenblick Mal Sekunde früh spät noch
schon vielleicht fast genug besser jung reich arm schön hässlich freundlich ernst lustig langweilig krank gesund sicher
gefährlich nervös offen geschlossen fertig frei teuer billig dunkel hell süß salzig bitter scharf trocken nass hart modern
berühmt wichtig nötig möglich unmöglich nützlich
`, sentences:[
    "Der Hund schläft unter dem Küchentisch.",
    "Morgen fahren wir mit der ganzen Familie ans Meer.",
    "Ich lese gern ein gutes Buch vor dem Schlafen.",
    "Das Mädchen malte eine gelbe Sonne an die Wand.",
    "Übe jeden Tag ein bisschen, dann tippst du schneller.",
    "Der Zug fährt um acht Uhr morgens ab.",
    "Meine Freunde haben die ganze Nacht gesungen und getanzt.",
    "Es ist kalt draußen, also nimm eine Jacke mit.",
    "Der Fluss fließt von Norden nach Süden durch das Dorf.",
    "Möchtest du einen Kaffee oder lieber einen Tee?",
    "Öffne das Fenster, damit frische Luft hereinkommt.",
    "Etwas Neues zu lernen lohnt sich immer.",
    "Der Laden an der Ecke verkauft sehr frisches Obst.",
    "Die Vögel fliegen hoch über die grünen Felder.",
    "Lass deine Finger auf der mittleren Reihe der Tastatur.",
  ], placement:"das las; sag alles. Victor jagt zwölf Boxkämpfer quer über den großen Sylter Deich. Ruf bitte 555 0192 an, am 27. Mai vor 16:30 und/oder später, okay?"},
  pt:{name:'Português (Brasil)', words:`
casa cachorro gato água sol lua mar céu terra árvore flor livro mesa cadeira porta janela rua cidade vila país mundo vida
tempo dia noite tarde manhã semana ano hora minuto amigo amiga família pai mãe filho filha irmão irmã criança homem mulher
gente pessoa trabalho escola aula professor comida pão leite café fruta maçã laranja verde vermelho azul branco preto
amarelo grande pequeno novo velho bom mau alto baixo longo curto rápido lento feliz triste fácil difícil perto longe aqui
ali agora sempre nunca também muito pouco mais menos bem mal sim não olá obrigado ser estar ter fazer ir vir ver olhar
dizer falar comer beber viver ler escrever jogar correr andar abrir fechar pensar querer poder saber conhecer dar levar
procurar encontrar chegar sair entrar voltar dormir trabalhar estudar aprender viajar comprar pagar cantar dançar nadar
música canção cor nome número palavra pergunta resposta ideia história viagem caminho carro trem avião barco praia montanha
rio floresta campo jardim inverno verão outono primavera chuva neve vento fogo luz olho mão pé cabeça coração boca nariz
cabelo corpo roupa sapato camisa dinheiro preço loja mercado praça parque hospital médico igreja festa presente jogo
equipe ganhar perder forte suave quente frio limpo sujo cheio vazio primeiro último junto sozinho outro mesmo cada tudo
nada algo alguém ninguém onde quando como porque mas entre até desde sobre contra sem com para durante dentro fora hoje
ontem logo lado fim
avô avó tio tia primo prima vizinho vizinha polícia cozinha banheiro cama sofá espelho copo prato colher garfo faca
garrafa caixa bolsa chave relógio telefone carta papel lápis caneta foto filme programa notícia jornal revista mapa ilha
lago vale deserto pedra areia grama folha galho raiz semente animal pássaro peixe cavalo vaca porco ovelha frango rato
coelho urso lobo leão tigre macaco cobra abelha borboleta formiga queijo ovo carne arroz sopa salada açúcar sal óleo
vinho suco biscoito bolo sorvete chocolate almoço jantar segunda terça quarta quinta sexta sábado domingo um dois três
quatro cinco seis sete oito nove dez cem mil metade lugar parte forma maneira razão verdade mentira problema solução
ajuda erro sorte medo amor sonho desejo esperança paz guerra força saúde doença dor riso silêncio barulho voz som cheiro
sabor vista mente lembrança futuro passado começo ordem mudança exemplo diferença acordo decisão escolha chance
experiência conhecimento ciência arte cultura língua governo lei direito dever liberdade sociedade empresa negócio
escritório reunião projeto plano meta sucesso esforço carreira salário conta banco cartão compra venda cliente produto
serviço qualidade quantidade tamanho peso altura distância velocidade clima estação mês século momento vez segundo cedo
ainda talvez quase bastante demais melhor pior maior menor jovem rico pobre bonito lindo feio inteligente gentil sério
divertido chato cansado doente seguro perigoso calmo nervoso aberto fechado pronto ocupado livre caro barato escuro
claro doce salgado amargo seco molhado duro moderno antigo famoso importante necessário possível útil
`, sentences:[
    "O cachorro dorme debaixo da mesa da cozinha.",
    "Amanhã vamos à praia com toda a família.",
    "Eu gosto de ler um bom livro antes de dormir.",
    "A menina pintou um sol amarelo na parede.",
    "Pratique um pouco todos os dias e você vai digitar mais rápido.",
    "O trem sai às oito horas da manhã.",
    "Meus amigos cantaram e dançaram a noite inteira.",
    "Está frio, então leve um casaco.",
    "O rio atravessa a cidade de norte a sul.",
    "Você quer um café ou prefere um chá?",
    "Abra a janela para entrar um pouco de ar fresco.",
    "Aprender algo novo sempre vale a pena.",
    "A loja da esquina vende frutas muito frescas.",
    "Os pássaros voam alto sobre os campos verdes.",
    "Mantenha os dedos na fileira do meio do teclado.",
  ], placement:"a sala; dada a falha. Zebras caolhas de Java querem passar fax para moças gigantes de New York. Ligue para 555 0192 antes das 16:30 do dia 27 de maio, e/ou mande mensagem, certo?"},
  it:{name:'Italiano', words:`
casa cane gatto acqua sole luna mare cielo terra albero fiore libro tavolo sedia porta finestra strada città paese mondo
vita tempo giorno notte sera mattina settimana anno ora minuto amico amica famiglia padre madre figlio figlia fratello
sorella bambino bambina uomo donna gente persona lavoro scuola classe maestro cibo pane latte caffè frutta mela arancia
verde rosso blu bianco nero giallo grande piccolo nuovo vecchio buono cattivo alto basso lungo corto veloce lento felice
triste facile difficile vicino lontano qui adesso sempre mai anche molto poco più meno bene male sì no ciao grazie essere
avere fare andare venire vedere guardare dire parlare mangiare bere vivere leggere scrivere giocare correre camminare
aprire chiudere pensare volere potere sapere conoscere dare portare cercare trovare arrivare uscire entrare tornare dormire
lavorare studiare imparare viaggiare comprare pagare cantare ballare nuotare musica canzone colore nome numero parola
domanda risposta idea storia viaggio macchina treno aereo barca spiaggia montagna fiume bosco campo giardino inverno estate
autunno primavera pioggia neve vento fuoco luce occhio mano piede testa cuore bocca naso capelli corpo vestito scarpa
camicia soldi prezzo negozio mercato piazza parco ospedale medico chiesa festa regalo gioco squadra vincere perdere forte
morbido caldo freddo pulito sporco pieno vuoto primo ultimo insieme solo altro stesso ogni tutto niente qualcosa qualcuno
nessuno dove quando come perché ma tra fino sopra sotto contro senza con per durante dentro fuori oggi ieri presto lato
nonno nonna zio zia cugino cugina vicino vicina polizia cucina bagno letto divano specchio bicchiere piatto cucchiaio
forchetta coltello bottiglia scatola borsa chiave orologio telefono lettera carta matita penna foto film programma notizia
giornale rivista mappa isola lago valle deserto pietra sabbia erba foglia ramo radice seme animale uccello pesce cavallo
mucca maiale pecora pollo topo coniglio orso lupo leone tigre scimmia serpente ape farfalla formica formaggio uovo carne
riso zuppa insalata zucchero sale olio vino succo biscotto torta gelato cioccolato colazione pranzo cena lunedì martedì
mercoledì giovedì venerdì sabato domenica uno due tre quattro cinque sei sette otto nove dieci cento mille metà luogo
posto parte forma modo ragione verità bugia problema soluzione aiuto errore fortuna paura amore sogno desiderio speranza
pace guerra forza salute malattia dolore risata silenzio rumore voce grido suono odore sapore vista mente ricordo futuro
passato presente inizio fine ordine cambiamento esempio differenza accordo decisione scelta occasione esperienza
conoscenza scienza arte cultura lingua governo legge diritto dovere libertà società azienda affare ufficio riunione
progetto piano obiettivo successo sforzo carriera stipendio conto banca acquisto vendita cliente prodotto servizio
qualità quantità misura peso altezza distanza velocità clima stagione mese secolo momento istante volta secondo tardi
ancora già forse quasi abbastanza troppo meglio peggio maggiore minore giovane ricco povero bello brutto intelligente
gentile simpatico serio divertente noioso stanco malato sano sicuro pericoloso calmo nervoso aperto chiuso pronto
occupato libero caro economico scuro chiaro dolce salato amaro secco bagnato duro moderno antico famoso importante
necessario possibile impossibile utile
`, sentences:[
    "Il cane dorme sotto il tavolo della cucina.",
    "Domani andiamo al mare con tutta la famiglia.",
    "Mi piace leggere un buon libro prima di dormire.",
    "La bambina ha dipinto un sole giallo sul muro.",
    "Esercitati un po' ogni giorno e scriverai più veloce.",
    "Il treno parte alle otto del mattino.",
    "I miei amici hanno cantato e ballato tutta la notte.",
    "Fa freddo, quindi porta una giacca.",
    "Il fiume attraversa il paese da nord a sud.",
    "Vuoi un caffè o preferisci un tè?",
    "Apri la finestra per far entrare un po' d'aria fresca.",
    "Imparare qualcosa di nuovo vale sempre la pena.",
    "Il negozio all'angolo vende frutta molto fresca.",
    "Gli uccelli volano alti sopra i campi verdi.",
    "Tieni le dita sulla fila centrale della tastiera.",
  ], placement:"la sala; dalla falla. Quel vituperabile xenofobo zelante assaggia il whisky ed esclama: alleluja! Chiama il 555 0192 entro le 16:30 del 27 maggio, e/o scrivi, va bene?"},
  ru:{name:'Русский', script:'cyrillic', words:`
дом кот собака вода солнце луна море небо земля дерево цветок книга стол стул дверь окно улица город деревня страна мир
жизнь время день ночь вечер утро неделя год час минута друг подруга семья отец мать сын дочь брат сестра ребёнок человек
мужчина женщина люди работа школа класс учитель еда хлеб молоко кофе чай фрукт яблоко зелёный красный синий белый чёрный
жёлтый большой маленький новый старый хороший плохой высокий низкий длинный короткий быстрый медленный счастливый
грустный лёгкий трудный близко далеко здесь там сейчас всегда никогда тоже очень много мало больше меньше хорошо плохо да
нет привет спасибо быть делать идти ехать видеть смотреть говорить сказать есть пить жить читать писать играть бежать
гулять открыть закрыть думать хотеть мочь знать давать брать искать найти прийти выйти войти вернуться спать работать
учиться покупать платить петь танцевать плавать музыка песня цвет имя число слово вопрос ответ идея история путь дорога
машина поезд самолёт корабль пляж гора река лес поле сад зима лето осень весна дождь снег ветер огонь свет глаз рука нога
голова сердце рот нос волосы тело одежда обувь рубашка деньги цена магазин рынок площадь парк больница врач праздник
подарок игра команда выиграть проиграть сильный мягкий тёплый холодный чистый грязный полный пустой первый последний
вместе один другой каждый всё ничего что кто где когда как почему но или и без для против над под между после до через
сегодня завтра вчера скоро весело тихо громко рядом бабушка дедушка кухня кровать зеркало стакан тарелка ложка вилка нож
бутылка сумка ключ часы телефон письмо бумага карандаш ручка фото фильм новости газета карта остров озеро камень песок
трава лист корень животное птица рыба лошадь корова свинья курица мышь заяц медведь волк лев обезьяна змея пчела бабочка
сыр яйцо мясо рис суп салат сахар соль масло сок торт шоколад завтрак обед ужин понедельник вторник среда четверг
пятница суббота воскресенье два три четыре пять шесть семь восемь девять десять сто тысяча место часть причина правда
помощь ошибка удача страх любовь мечта надежда сила здоровье боль смех тишина шум голос звук вкус память будущее прошлое
начало конец порядок пример разница решение выбор опыт знание наука искусство язык закон свобода общество бизнес офис
встреча проект план цель успех усилие зарплата банк покупка клиент качество размер вес высота скорость погода месяц век
момент раз секунда рано поздно ещё уже может почти довольно слишком лучше хуже молодой богатый бедный красивый умный
добрый серьёзный смешной скучный усталый больной здоровый опасный спокойный открытый закрытый готовый занятый свободный
дорогой дешёвый тёмный светлый сладкий солёный горький сухой мокрый твёрдый современный известный важный нужный
`, sentences:[
    "Собака спит под столом на кухне.",
    "Завтра мы всей семьёй поедем на море.",
    "Я люблю читать хорошую книгу перед сном.",
    "Девочка нарисовала жёлтое солнце на стене.",
    "Тренируйся немного каждый день, и ты будешь печатать быстрее.",
    "Поезд отправляется в восемь часов утра.",
    "Мои друзья пели и танцевали всю ночь.",
    "На улице холодно, поэтому возьми куртку.",
    "Река течёт через деревню с севера на юг.",
    "Хочешь кофе или лучше чай?",
    "Открой окно, чтобы впустить свежий воздух.",
    "Учиться чему-то новому всегда полезно.",
    "Магазин на углу продаёт очень свежие фрукты.",
    "Птицы летают высоко над зелёными полями.",
    "Держи пальцы на средней строке клавиатуры.",
  ], placement:"вода, лад; два дела. Съешь же ещё этих мягких французских булок, да выпей чаю. Позвони 555 0192 до 16:30, 27 мая, и/или напиши, хорошо?"},
  el:{name:'Ελληνικά', script:'greek', punct:{'?':';'}, words:`
σπίτι γάτα σκύλος νερό ήλιος φεγγάρι θάλασσα ουρανός γη δέντρο λουλούδι βιβλίο τραπέζι καρέκλα πόρτα παράθυρο δρόμος πόλη
χωριό χώρα κόσμος ζωή χρόνος μέρα νύχτα βράδυ πρωί εβδομάδα ώρα λεπτό φίλος φίλη οικογένεια πατέρας μητέρα γιος κόρη
αδελφός αδελφή παιδί άνθρωπος άντρας γυναίκα δουλειά σχολείο τάξη δάσκαλος φαγητό ψωμί γάλα καφές τσάι φρούτο μήλο
πράσινο κόκκινο μπλε άσπρο μαύρο κίτρινο μεγάλος μικρός νέος παλιός καλός κακός ψηλός χαμηλός μακρύς κοντός γρήγορος
αργός χαρούμενος λυπημένος εύκολος δύσκολος κοντά μακριά εδώ εκεί τώρα πάντα ποτέ επίσης πολύ λίγο καλά ναι όχι γεια
ευχαριστώ είμαι έχω κάνω πάω έρχομαι βλέπω κοιτάζω λέω μιλάω τρώω πίνω ζω διαβάζω γράφω παίζω τρέχω περπατάω ανοίγω
κλείνω σκέφτομαι θέλω μπορώ ξέρω δίνω παίρνω ψάχνω βρίσκω φτάνω βγαίνω μπαίνω γυρίζω κοιμάμαι δουλεύω μαθαίνω ταξιδεύω
αγοράζω πληρώνω τραγουδάω χορεύω κολυμπάω μουσική τραγούδι χρώμα όνομα αριθμός λέξη ερώτηση απάντηση ιδέα ιστορία
ταξίδι αυτοκίνητο τρένο αεροπλάνο πλοίο παραλία βουνό ποτάμι δάσος χωράφι κήπος χειμώνας καλοκαίρι φθινόπωρο άνοιξη
βροχή χιόνι άνεμος φωτιά φως μάτι χέρι πόδι κεφάλι καρδιά στόμα μύτη μαλλιά σώμα ρούχα παπούτσι πουκάμισο λεφτά τιμή
μαγαζί αγορά πλατεία πάρκο νοσοκομείο γιατρός γιορτή δώρο παιχνίδι ομάδα κερδίζω χάνω δυνατός μαλακός ζεστός κρύος
καθαρός γεμάτος άδειος πρώτος τελευταίος μαζί μόνος άλλος κάθε όλα τίποτα κάτι κάποιος κανείς πού πότε πώς γιατί αλλά
και με χωρίς για πάνω κάτω μετά πριν σήμερα αύριο χθες σύντομα γιαγιά παππούς κουζίνα κρεβάτι καθρέφτης ποτήρι πιάτο
κουτάλι πιρούνι μαχαίρι μπουκάλι τσάντα κλειδί ρολόι τηλέφωνο γράμμα χαρτί μολύβι στυλό ταινία εφημερίδα χάρτης νησί
λίμνη πέτρα άμμος χόρτο φύλλο ζώο πουλί ψάρι άλογο αγελάδα γουρούνι κότα ποντίκι κουνέλι αρκούδα λύκος λιοντάρι
μαϊμού φίδι μέλισσα πεταλούδα τυρί αυγό κρέας ρύζι σούπα σαλάτα ζάχαρη αλάτι λάδι κρασί χυμός γλυκό σοκολάτα πρωινό
μεσημεριανό βραδινό Δευτέρα Τρίτη Τετάρτη Πέμπτη Παρασκευή Σάββατο Κυριακή δύο τρία τέσσερα πέντε έξι επτά οχτώ εννιά
δέκα εκατό χίλια μέρος λόγος αλήθεια βοήθεια λάθος τύχη φόβος αγάπη όνειρο ελπίδα ειρήνη δύναμη υγεία πόνος γέλιο
σιωπή φωνή ήχος γεύση μνήμη μέλλον παρελθόν αρχή τέλος παράδειγμα διαφορά απόφαση επιλογή εμπειρία γνώση επιστήμη
τέχνη γλώσσα νόμος ελευθερία κοινωνία εταιρεία γραφείο συνάντηση σχέδιο στόχος επιτυχία μισθός τράπεζα πελάτης ποιότητα
μέγεθος βάρος ύψος ταχύτητα καιρός μήνας αιώνας στιγμή φορά νωρίς αργά ακόμα ήδη ίσως σχεδόν αρκετά καλύτερα χειρότερα
νεαρός πλούσιος φτωχός όμορφος έξυπνος ευγενικός σοβαρός αστείος κουρασμένος άρρωστος ήρεμος ανοιχτός κλειστός έτοιμος
ελεύθερος ακριβός φθηνός σκοτεινός γλυκός αλμυρός πικρός στεγνός σύγχρονος διάσημος σημαντικός χρήσιμος
`, sentences:[
    "Ο σκύλος κοιμάται κάτω από το τραπέζι της κουζίνας.",
    "Αύριο θα πάμε στη θάλασσα με όλη την οικογένεια.",
    "Μου αρέσει να διαβάζω ένα καλό βιβλίο πριν κοιμηθώ.",
    "Το κορίτσι ζωγράφισε έναν κίτρινο ήλιο στον τοίχο.",
    "Εξασκήσου λίγο κάθε μέρα και θα γράφεις πιο γρήγορα.",
    "Το τρένο φεύγει στις οκτώ το πρωί.",
    "Οι φίλοι μου τραγούδησαν και χόρεψαν όλη τη νύχτα.",
    "Κάνει κρύο, γι' αυτό πάρε ένα μπουφάν.",
    "Το ποτάμι διασχίζει το χωριό από βορρά προς νότο.",
    "Θέλεις καφέ ή προτιμάς τσάι;",
    "Άνοιξε το παράθυρο να μπει φρέσκος αέρας.",
    "Αξίζει πάντα να μαθαίνεις κάτι καινούργιο.",
    "Το μαγαζί στη γωνία πουλάει πολύ φρέσκα φρούτα.",
    "Τα πουλιά πετούν ψηλά πάνω από τα πράσινα χωράφια.",
    "Κράτα τα δάχτυλα στη μεσαία σειρά του πληκτρολογίου.",
  ], placement:"δα, λα; γάλα. Ξεσκεπάζω την ψυχοφθόρα βδελυγμία. Πάρε τηλέφωνο στο 555 0192 πριν τις 16:30, στις 27 Μαρτίου, και/ή στείλε μήνυμα, εντάξει;"},
  ar:{name:'العربية', script:'arabic', rtl:true, punct:{',':'،','?':'؟',';':'؛'}, words:`
بيت قطة كلب ماء شمس قمر بحر سماء أرض شجرة زهرة كتاب طاولة كرسي باب نافذة شارع مدينة قرية بلد عالم حياة وقت يوم ليل
مساء صباح أسبوع سنة ساعة دقيقة صديق صديقة عائلة أب أم ابن ابنة أخ أخت طفل رجل امرأة ناس عمل مدرسة صف معلم طعام خبز
حليب قهوة شاي فاكهة تفاحة أخضر أحمر أزرق أبيض أسود أصفر كبير صغير جديد قديم جيد سيئ طويل قصير سريع بطيء سعيد حزين
سهل صعب قريب بعيد هنا هناك الآن دائما أبدا أيضا جدا كثير قليل نعم لا مرحبا شكرا كتب قرأ ذهب جاء رأى قال أكل شرب عاش
لعب ركض مشى فتح أغلق فكر أراد عرف أعطى أخذ بحث وجد وصل خرج دخل رجع نام درس تعلم سافر اشترى دفع غنى رقص سبح موسيقى
أغنية لون اسم رقم كلمة سؤال جواب فكرة قصة رحلة طريق سيارة قطار طائرة سفينة شاطئ جبل نهر غابة حقل حديقة شتاء صيف خريف
ربيع مطر ثلج ريح نار نور عين يد رأس قلب فم أنف شعر جسم ملابس حذاء قميص مال سعر متجر سوق ساحة مستشفى طبيب عيد هدية
لعبة فريق فاز خسر قوي ناعم حار بارد نظيف وسخ ممتلئ فارغ أول آخر معا وحده كل شيء من أين متى كيف لماذا لكن أو مع بدون
إلى على في تحت فوق بعد قبل اليوم غدا أمس قريبا جدة جد مطبخ سرير مرآة كوب صحن ملعقة شوكة سكين زجاجة حقيبة مفتاح هاتف
رسالة ورق قلم صورة فيلم جريدة خريطة جزيرة بحيرة حجر رمل عشب ورقة حيوان طائر سمكة حصان بقرة دجاجة فأر أرنب دب ذئب
أسد قرد ثعبان نحلة فراشة جبن بيضة لحم أرز حساء سلطة سكر ملح زيت عصير كعكة شوكولاتة فطور غداء عشاء الاثنين الثلاثاء
الأربعاء الخميس الجمعة السبت الأحد واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة مئة ألف مكان جزء سبب حقيقة
مساعدة خطأ حظ خوف حب حلم أمل سلام قوة صحة ألم ضحك صمت صوت طعم ذاكرة مستقبل ماضي بداية نهاية مثال فرق قرار اختيار
تجربة معرفة علم فن لغة قانون حرية مجتمع شركة مكتب اجتماع مشروع خطة هدف نجاح راتب بنك زبون جودة حجم وزن سرعة طقس شهر
قرن لحظة مرة مبكرا متأخرا ربما تقريبا أفضل أسوأ شاب غني فقير جميل ذكي لطيف جاد مضحك متعب مريض هادئ مفتوح مغلق جاهز
مشغول حر غالي رخيص مظلم حلو مالح مر جاف حديث مشهور مهم مفيد
`, sentences:[
    "الكلب نائم تحت طاولة المطبخ.",
    "غدا سنذهب إلى البحر مع كل العائلة.",
    "أحب أن أقرأ كتابا جيدا قبل النوم.",
    "رسمت البنت شمسا صفراء على الحائط.",
    "تدرب قليلا كل يوم وستكتب أسرع.",
    "يغادر القطار في الساعة الثامنة صباحا.",
    "غنى أصدقائي ورقصوا طوال الليل.",
    "الجو بارد، لذلك خذ معطفا.",
    "يمر النهر عبر القرية من الشمال إلى الجنوب.",
    "هل تريد قهوة أم تفضل الشاي؟",
    "افتح النافذة ليدخل الهواء النقي.",
    "تعلم شيء جديد يستحق دائما.",
    "المتجر في الزاوية يبيع فاكهة طازجة جدا.",
    "الطيور تطير عاليا فوق الحقول الخضراء.",
    "أبق أصابعك على الصف الأوسط من لوحة المفاتيح.",
  ], placement:"سبت، باب؛ بنت. صف خلق خود كمثل الشمس إذ بزغت يحظى الضجيع بها نجلاء معطار. اتصل على 555 0192 قبل 16:30 يوم 27 مايو، و/أو اكتب رسالة، حسنا؟"},
  hi:{name:'हिन्दी', script:'devanagari', punct:{'.':'।'}, words:`
घर बिल्ली कुत्ता पानी सूरज चाँद समुद्र आसमान धरती पेड़ फूल किताब मेज़ कुर्सी दरवाज़ा खिड़की सड़क शहर गाँव देश दुनिया
जीवन समय दिन रात शाम सुबह हफ़्ता साल घंटा मिनट दोस्त परिवार पिता माता बेटा बेटी भाई बहन बच्चा आदमी औरत लोग काम
स्कूल कक्षा शिक्षक खाना रोटी दूध चाय फल सेब हरा लाल नीला सफ़ेद काला पीला बड़ा छोटा नया पुराना अच्छा बुरा ऊँचा
लंबा तेज़ धीरे खुश उदास आसान मुश्किल पास दूर यहाँ वहाँ अब हमेशा कभी भी बहुत थोड़ा ज़्यादा कम हाँ नहीं नमस्ते
धन्यवाद होना करना जाना आना देखना कहना बोलना पीना रहना पढ़ना लिखना खेलना दौड़ना चलना खोलना सोचना चाहना सकना
जानना देना लेना ढूँढना मिलना पहुँचना निकलना सोना सीखना घूमना ख़रीदना गाना नाचना तैरना संगीत गीत रंग नाम संख्या
शब्द सवाल जवाब विचार कहानी यात्रा रास्ता गाड़ी रेल जहाज़ पहाड़ नदी जंगल खेत बगीचा सर्दी गर्मी बारिश बर्फ़ हवा आग
रोशनी आँख हाथ पैर सिर दिल मुँह नाक बाल शरीर कपड़े जूता कमीज़ पैसा दाम दुकान बाज़ार अस्पताल डॉक्टर त्योहार तोहफ़ा
खेल टीम जीतना हारना मज़बूत नरम गरम ठंडा साफ़ गंदा भरा खाली पहला आख़िरी साथ अकेला दूसरा हर सब कुछ कोई कौन कहाँ
कब कैसे क्यों लेकिन या और लिए ऊपर नीचे बाद पहले आज कल जल्दी दादी दादा नानी नाना रसोई बिस्तर शीशा गिलास थाली
चम्मच चाकू बोतल थैला चाबी घड़ी फ़ोन चिट्ठी काग़ज़ पेंसिल क़लम तस्वीर फ़िल्म अख़बार नक़्शा द्वीप झील पत्थर रेत घास
पत्ता जानवर पक्षी मछली घोड़ा गाय सूअर मुर्गी चूहा खरगोश भालू भेड़िया शेर बंदर साँप मधुमक्खी तितली पनीर अंडा
मांस चावल सूप सलाद चीनी नमक तेल रस मिठाई नाश्ता सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार एक दो तीन
चार पाँच छह सात आठ नौ दस सौ हज़ार जगह हिस्सा कारण सच मदद ग़लती किस्मत डर प्यार सपना उम्मीद शांति ताक़त सेहत
दर्द हँसी चुप्पी आवाज़ स्वाद याद भविष्य अतीत शुरुआत अंत उदाहरण फ़र्क़ फ़ैसला चुनाव अनुभव ज्ञान विज्ञान कला भाषा
क़ानून आज़ादी समाज कंपनी दफ़्तर बैठक योजना लक्ष्य सफलता तनख़्वाह बैंक ग्राहक आकार वज़न रफ़्तार मौसम महीना सदी पल
बार शायद लगभग काफ़ी बेहतर जवान अमीर ग़रीब सुंदर होशियार दयालु गंभीर मज़ेदार थका बीमार शांत खुला बंद तैयार व्यस्त
आज़ाद महँगा सस्ता अँधेरा मीठा नमकीन कड़वा सूखा गीला आधुनिक मशहूर ज़रूरी उपयोगी
`, sentences:[
    "कुत्ता रसोई की मेज़ के नीचे सो रहा है।",
    "कल हम पूरे परिवार के साथ समुद्र जाएँगे।",
    "मुझे सोने से पहले अच्छी किताब पढ़ना पसंद है।",
    "लड़की ने दीवार पर पीला सूरज बनाया।",
    "हर दिन थोड़ा अभ्यास करो और तुम तेज़ लिखोगे।",
    "रेलगाड़ी सुबह आठ बजे निकलती है।",
    "मेरे दोस्तों ने पूरी रात गाया और नाचा।",
    "बाहर ठंड है, इसलिए जैकेट ले लो।",
    "नदी गाँव के बीच से उत्तर से दक्षिण की ओर बहती है।",
    "क्या तुम कॉफ़ी लोगे या चाय?",
    "ताज़ी हवा के लिए खिड़की खोल दो।",
    "कुछ नया सीखना हमेशा अच्छा होता है।",
    "कोने की दुकान बहुत ताज़े फल बेचती है।",
    "पक्षी हरे खेतों के ऊपर ऊँचे उड़ते हैं।",
    "अपनी उँगलियाँ कीबोर्ड की बीच वाली पंक्ति पर रखो।",
  ], placement:"कल पता, मत रख। ऋषियों को सताने वाले दुष्ट राक्षसों के राजा रावण का सर्वनाश करने वाले विष्णु के अवतार भगवान श्रीराम अयोध्या के महाराज दशरथ के बड़े सपुत्र थे। मुझे 555 0192 पर 16:30 से पहले फ़ोन करो, ठीक है?"},
};
let WORDS = [], GAME_WORDS = [], SENTENCES = [], PLACEMENT_TEXT = '';
