// Database massiccio e ricchissimo di opzioni per una rigiocabilità infinita.
// Centinaia di opzioni per ciascuna categoria, accuratamente selezionate per stimolare indizi creativi e dibattiti.

export const GAME_DATABASE = {
  luoghi: [
    // --- Capitali & Metropoli Mondiali ---
    "Venezia (Italia)", "Tokyo (Giappone)", "Parigi (Francia)", "New York (USA)", "Londra (Regno Unito)",
    "Il Cairo (Egitto)", "Mosca (Russia)", "Rio de Janeiro (Brasile)", "Sydney (Australia)", "Berlino (Germania)",
    "Roma (Italia)", "Bangkok (Thailandia)", "Amsterdam (Paesi Bassi)", "L'Avana (Cuba)", "Dubai (Emirati Arabi)",
    "Pechino (Cina)", "Atene (Grecia)", "Istanbul (Turchia)", "Las Vegas (USA)", "Gerusalemme (Israele)",
    "Kyoto (Giappone)", "Reykjavík (Islanda)", "Dublino (Irlanda)", "Seul (Corea del Sud)", "Vienna (Austria)",
    "Buenos Aires (Argentina)", "Praga (Repubblica Ceca)", "San Francisco (USA)", "Città del Capo (Sudafrica)", "Marrakech (Marocco)",
    "Edimburgo (Scozia)", "Barcellona (Spagna)", "San Pietroburgo (Russia)", "Belfast (Irlanda del Nord)", "Singapore",
    "Hong Kong", "Mumbai (India)", "Città del Messico", "Nairobi (Kenya)", "Toronto (Canada)",
    "Budapest (Ungheria)", "Lisbona (Portogallo)", "Stoccolma (Svezia)", "Copenaghen (Danimarca)", "Helsinki (Finlandia)",
    "Oslo (Norvegia)", "Varsavia (Polonia)", "Bruxelles (Belgio)", "Monaco di Baviera (Germania)", "Napoli (Italia)",
    "Firenze (Italia)", "Palermo (Italia)", "Milano (Italia)", "Miami (USA)", "Chicago (USA)",
    "New Orleans (USA)", "Los Angeles / Hollywood (USA)", "Honolulu (Hawaii)", "Bogotà (Colombia)", "Santiago del Cile",
    "Lima (Perù)", "Montevideo (Uruguay)", "Casablanca (Marocco)", "Zanzibar (Tanzania)", "Katmandu (Nepal)",
    "Hanoi (Vietnam)", "Kuala Lumpur (Malesia)", "Manila (Filippine)", "Taipei (Taiwan)", "Ginevra (Svizzera)",

    // --- Luoghi Geografici Estremi & Meraviglie Naturali ---
    "Polo Nord (Artide)", "Antartide (Polo Sud)", "Deserto del Sahara", "Foresta Amazzonica", "Monte Everest (Himalaya)",
    "Fossa delle Marianne (Abissi Oceanici)", "Triangolo delle Bermuda", "Grand Canyon (USA)", "Cascate del Niagara", "Cratere del Vesuvio",
    "Isola di Pasqua (Oceano Pacifico)", "Valle della Morte (California)", "Isole Galapagos (Ecuador)", "Monte Fuji (Giappone)", "Groenlandia (Ghiacci)",
    "Grande Barriera Corallina (Australia)", "Deserto di Atacama (Cile)", "Taiga Siberiana (Russia)", "Canyon del Colorado", "Vulcano Kilimangiaro (Tanzania)",
    "Fiume Nilo (Egitto)", "Lago Loch Ness (Scozia)", "Mont Saint-Michel (Francia)", "Cascate Vittoria (Zambia/Zimbabwe)", "Fiume Gange (India)",
    "Vulcano Krakatoa (Indonesia)", "Deserto del Gobi (Mongolia)", "Fiordi Norvegesi", "Foresta Nera (Germania)", "Altopiano del Tibet",
    "Lago Baikal (Siberia)", "Salar de Uyuni (Deserto di Sale, Bolivia)", "Vulcano Etna (Sicilia)", "Capo Horn (Cile)", "Stretto di Gibilterra",
    "Isole Maldive", "Isole Bora Bora (Polinesia)", "Monte Bianco (Alpi)", "Cascate dell'Iguazú (Brasile/Argentina)", "Parco Nazionale di Yellowstone (USA)",
    "Geyser d'Islanda", "Cratere di Ngorongoro (Tanzania)", "Isola di Madagascar", "Baia di Halong (Vietnam)", "Grotte di Cristallo di Naica (Messico)",

    // --- Monumenti Storici & Siti Archeologici ---
    "Piramidi di Giza & Sfinge (Egitto)", "Colosseo (Roma)", "Grande Muraglia Cinese", "Machu Picchu (Perù)", "Taj Mahal (India)",
    "Petra (Giordania)", "Stonehenge (Inghilterra)", "Acropoli & Partenone (Atene)", "Città Proibita (Pechino)", "Torre Eiffel (Parigi)",
    "Statua della Libertà (New York)", "Cattedrale di Notre-Dame (Parigi)", "Cremlino & Piazza Rossa (Mosca)", "Chichén Itzá (Messico)", "Castello di Bran / Dracula (Romania)",
    "Isola e Prigione di Alcatraz (USA)", "Tempio di Angkor Wat (Cambogia)", "Torre di Londra (Regno Unito)", "Scavi Archeologici di Pompei", "Castello di Neuschwanstein (Baviera)",
    "Canale di Panama", "Canale di Suez (Egitto)", "Piazza San Marco (Venezia)", "Basilica di Santa Sofia (Istanbul)", "Esercito di Terracotta di Xi'an (Cina)",
    "Palazzo di Cnosso & Labirinto del Minotauro (Creta)", "Biblioteca di Alessandria d'Egitto", "Torre di Pisa (Italia)", "Reggia di Versailles (Francia)", "Palazzo di Westminster & Big Ben (Londra)",
    "Cattedrale di San Basilio (Mosca)", "Tempio di Abu Simbel (Egitto)", "Teotihuacan (Messico)", "Castello di Edimburgo (Scozia)", "Palazzo dell'Alhambra (Spagna)",
    "Moai di Rapa Nui", "Anfiteatro di El Jem (Tunisia)", "Mausoleo di Alicarnasso", "Faro di Alessandria", "Giardini Pensili di Babilonia",

    // --- Basi Segrete, Spionaggio & Installazioni Militari ---
    "Area 51 (Nevada, USA)", "Stazione Spaziale Internazionale (ISS)", "Bunker Sotterraneo Anti-Atomico NORAD", "Base Lunare Alpha", "Sottomarino Nucleare in Immersione",
    "Archivi Segreti del Vaticano", "Laboratorio del CERN (Ginevra)", "Miniera di Diamanti di Mirny (Siberia)", "Fort Knox (Riserva Aurea USA)", "Isola di Sentinel del Nord",
    "Treno Transiberiano in Corsa", "Hotel Overlook (Montagne Rocciose)", "Base Antartica McMurdo", "Piattaforma Petrolifera nel Mare del Nord", "Laboratorio di Chernobyl (Ucraina)",
    "Cosmodromo di Bajkonur (Kazakistan)", "Base di Lancio Cape Canaveral (USA)", "Bunker del Fuhrer (Berlino)", "Centro Spionaggio GCHQ / Cheltenham", "Isola di Guam (Oceano Pacifico)",
    "Base Sotterranea di Cheyenne Mountain", "Svalbard Global Seed Vault (Isole Svalbard)", "Laboratorio di Ricerca di Wuhan", "Hangars Segreti di Roswell (Nuovo Messico)", "Isola delle Bambole (Messico)",
    "Portaerei Nucleare in Alto Mare", "Città Fantasma di Pripyat", "Silos Missilistico Abbandonato nel Deserto", "Ambasciata USA a Mosca (Microfonata)", "Tunnel della Manica tra Francia e UK",

    // --- Luoghi Mitici, Fantastici & Bizzarri ---
    "Atlantide (Città Sommersa)", "El Dorado (La Città d'Oro Perduta)", "Isola di Avalon & Tomba di Artù", "Il Giardino dell'Eden", "Città Sotterranea di Derinkuyu (Turchia)",
    "Stazione di Ricerca Sperimentale su Marte", "Dirigibile Zeppelin nei Cieli della Germania", "Palazzo di Vetro dell'ONU (New York)", "Caveau di una Banca Svizzera a Zurigo", "Treno Orient Express nei Balcani",
    "Piazza Tienanmen (Pechino)", "Isola di Hashima (Giappone, Isola Fantasma)", "Valle dei Re (Egitto)", "Misteriosa Foresta di Hoia Baciu (Romania)", "Castello delle Ombre"
  ],

  epoche: [
    // --- Preistoria & Alba dell'Umanità ---
    "Preistoria & Uomini delle Caverne (100.000 a.C.)",
    "Era dei Dinosauri & Giurassico (150 Milioni di anni fa)",
    "Età della Pietra & Scoperta del Fuoco (50.000 a.C.)",
    "Era Glaciale & Caccia al Mammut (20.000 a.C.)",
    "Rivoluzione del Neolitico & Nascita dell'Agricoltura (8000 a.C.)",
    "Età del Bronzo & Prime Città-Stato (3000 a.C.)",
    "Età del Ferro & Prime Forbici e Spade (1000 a.C.)",

    // --- Grandi Civiltà Antiche ---
    "Antico Egitto dei Faraoni & Costruzione delle Piramidi (2500 a.C.)",
    "Regno di Tutankhamon & Valle dei Re (1330 a.C.)",
    "Regno di Cleopatra & Tramonto dell'Egitto (30 a.C.)",
    "Antica Babilonia & Codice di Hammurabi (1750 a.C.)",
    "Antica Fenicia & Primi Mercanti Navigatori (1100 a.C.)",
    "Antica Grecia Classica, Filosofi & Democrazia ad Atene (450 a.C.)",
    "Guerra di Troia & Cavallo di Legno (1200 a.C.)",
    "Sparta dei 300 Guerrieri & Battaglia delle Termopili (480 a.C.)",
    "Impero di Alessandro Magno & Conquista dell'Asia (330 a.C.)",
    "Repubblica Romana & Guerre Puniche contro Annibale (218 a.C.)",
    "Impero Romano di Giulio Cesare & Idi di Marzo (44 a.C.)",
    "Roma Imperiale dei Gladiatori & Colosseo (Anno 100 d.C.)",
    "Regno dell'Imperatore Nerone & Incendio di Roma (Anno 64 d.C.)",
    "Caduta dell'Impero Romano d'Occidente & Invasioni Barbariche (Anno 476)",
    "Impero Cinese della Dinastia Qin & Grande Muraglia (220 a.C.)",
    "Antica India dell'Impero Maurya & Re Ashoka (250 a.C.)",
    "Civiltà Maya & Misteriose Piramidi nella Giungla (Anno 600 d.C.)",
    "Civiltà Inca & Costruzione di Machu Picchu sulle Ande (1450)",

    // --- Medioevo, Cavalieri & Feudalesimo ---
    "Epoca di Re Artù, Camelot & Cavalieri della Tavola Rotonda (Anno 500)",
    "Espansione Araba & Mille e Una Notte a Baghdad (Anno 800)",
    "Epoca Vichinga, Saccheggi & Navi Drakkar (Anno 900)",
    "Anno Mille & Paura della Fine del Mondo (Anno 1000)",
    "Battaglia di Hastings & Guglielmo il Conquistatore (1066)",
    "Medioevo delle Crociate & Ordine dei Cavalieri Templari (Anno 1190)",
    "Firma della Magna Charta in Inghilterra (Anno 1215)",
    "Impero Mongolo delle Steppe di Gengis Khan (Anno 1240)",
    "Viaggi di Marco Polo sulla Via della Seta (Anno 1275)",
    "Giappone Feudale, Epoca dei Samurai & Ninja (Anno 1300)",
    "La Grande Peste Nera in Europa (Anno 1348)",
    "Guerra dei Cent'Anni tra Francia e Inghilterra & Giovanna d'Arco (1430)",
    "Invenzione della Stampa a Caratteri Mobili di Gutenberg (1455)",
    "Caduta di Costantinopoli & Fine dell'Impero Bizantino (Anno 1453)",

    // --- Rinascimento, Scoperte & Imperi ---
    "Rinascimento Italiano, Bottega di Leonardo da Vinci & Firenze Medicea (1500)",
    "Scoperta dell'America & Caravelle di Cristoforo Colombo (1492)",
    "Conquista Spagnola degli Aztechi & Hernán Cortés (1520)",
    "Riforma Protestante di Martin Lutero (1517)",
    "Inghilterra Tudor di Re Enrico VIII & Elisabetta I (1550)",
    "Epoca del Teatro di William Shakespeare a Londra (1600)",
    "Processo a Galileo Galilei & Rivoluzione Scientifica (1633)",
    "Guerra dei Trent'Anni in Europa (1618-1648)",
    "Corte di Versailles & Regno del Re Sole Luigi XIV (1680)",
    "Età d'Oro della Pirateria nei Caraibi & Barbanera (1715)",
    "Epoca dell'Illuminismo, Enciclopedia & Salotti di Parigi (1760)",
    "Rivoluzione Americana & Dichiarazione d'Indipendenza (1776)",
    "Rivoluzione Francese, Presa della Bastiglia & Ghigliottina (1789)",

    // --- Secolo XIX (1800) ---
    "Epoca Napoleonica & Battaglia di Waterloo (1815)",
    "Rivoluzione Industriale, Miniere di Carbone & Treni a Vapore (1840)",
    "Moti Rivoluzionari del 1848 in Europa ('La Primavera dei Popoli')",
    "Guerra di Secessione Americana & Battaglia di Gettysburg (1863)",
    "Epopea del Far West, Pistoleri, Saloon & Corsa all'Oro (1875)",
    "Epoca Vittoriana & Londra di Jack lo Squartatore (1888)",
    "Risorgimento Italiano & Spedizione dei Mille di Garibaldi (1860)",
    "Corsa all'Oro del Klondike nel Grande Nord (1898)",
    "Belle Époque Parigina, Moulin Rouge & Grandi Esposizioni (1900)",
    "Naufragio del Titanic nell'Oceano Atlantico (1912)",

    // --- Secolo XX (1900) ---
    "Prima Guerra Mondiale, Guerra di Trincea & Gas Asfissianti (1916)",
    "Rivoluzione Russa d'Ottobre & Caduta dello Zar (1917)",
    "Anni Venti Ruggenti, Charleston, Gangster & Proibizionismo ad Al Capone (1925)",
    "Grande Depressione del 1929 & Crollo di Wall Street (1930)",
    "Guerra Civile Spagnola (1936)",
    "Seconda Guerra Mondiale, Battaglia di Stalingrado & Sbarco in Normandia (1944)",
    "Crisi Nucleare di Hiroshima & Fine della Seconda Guerra Mondiale (1945)",
    "Nascita della Guerra Fredda & Crisi di Berlino (1948)",
    "Anni '50: Nascita del Rock'n'Roll, Marilyn Monroe & Boom Economico (1955)",
    "Guerra di Corea & M.A.S.H. (1951)",
    "Rivoluzione Cubana di Fidel Castro & Che Guevara (1959)",
    "Crisi dei Missili di Cuba & Minaccia Termonucleare (1962)",
    "Assassinio di John F. Kennedy a Dallas (1963)",
    "Corsa allo Spazio & Allunaggio dell'Apollo 11 sulla Luna (1969)",
    "Guerra del Vietnam & Battaglie nella Giungla (1968)",
    "Movimento Figli dei Fiori, Pace nel Mondo & Festival di Woodstock (1969)",
    "Anni '70: Febbre della Disco Music allo Studio 54 & Scandalo Watergate (1975)",
    "Anni '80: Guerra Fredda di Reagan, Synthwave, Walkman & Film Cult (1984)",
    "Disastro Nucleare di Chernobyl (1986)",
    "Caduta del Muro di Berlino & Fine della Cortina di Ferro (1989)",
    "Anni '90: Guerra del Golfo, Musica Grunge, Nascita del World Wide Web (1994)",
    "Notte di Capodanno del Millennio & Psicosi del Millennium Bug (31 Dicembre 1999)",

    // --- Secolo XXI & Presente ---
    "Attacco alle Torri Gemelle dell'11 Settembre (2001)",
    "Nascita degli Smartphone & Social Network (2008)",
    "Corsa alle Criptovalute & Big Tech Boom (2017)",
    "Grande Lockdown Pandemico Globale (2020)",
    "Era dell'Intelligenza Artificiale Generativa & Robotica (2024)",

    // --- Futuro, Cyberpunk & Fantascienza ---
    "Anno 2045: Prime Colonie Umane Autosufficienti su Marte",
    "Anno 2077: Metropoli Cyberpunk, Corporazioni Dominanti & Hacker Potenziati",
    "Anno 2100: Catastrofe Climatica Globale & Città Galleggianti negli Oceani",
    "Anno 2150: Prima Guerra tra Umani e Intelligenza Artificiale Ribelle",
    "Anno 2250: Navi Spaziali Generazionali in Viaggio verso Alpha Centauri",
    "Anno 2500: Impero Galattico Interplanetario & Motori a Iper-Spazio",
    "Anno 3000: Umanità Trascendente in Coscienza Digitale Eterna",
    "Futuro Post-Apocalittico Desolato alla Mad Max tra Sabbia e Rottami",
    "Futuro Distopico alla Matrix: Umanità Prigioniera di una Realtà Virtuale",
    "Futuro Steampunk: Città Fluttuanti a Vapore tra le Nuvole"
  ],

  oggetti: [
    // --- Artefatti Mistici, Antichi & Mitologici ---
    "Il Sacro Graal (Coppa dell'Ultima Cena)", "L'Arca dell'Alleanza Perduta", "La Spada Excalibur di Re Artù", "Il Vello d'Oro della Colchide",
    "La Maschera Funeraria d'Oro di Tutankhamon", "La Stele di Rosetta con i Geroglifici", "Il Teschio di Cristallo di Quarzo Puro",
    "Il Manoscritto Voynich (Cifrato e Indecifrato)", "La Pietra Filosofale Alchemica", "La Lancia Sacra di Longino",
    "La Corona Ferrea dei Re d'Italia", "La Corona Imperiale di Carlo Magno", "Il Vaso di Pandora Sigillato",
    "Il Diario Segreto con i Codici di Leonardo da Vinci", "L'Occhio d'Oro di Horus", "L'Amuleto Magico dello Scarabeo di Giada",
    "La Mappa Originale dell'Isola del Tesoro di Barbanera", "La Tavola di Smeraldo di Ermete Trismegisto", "Un Uovo Fabergé Imperiale dello Zar con Meccanismo a Carica",
    "La Gioconda Autentica di Leonardo (Rubata dal Louvre)", "Statua del Falco Maltese in Oro Massiccio e Piombo", "La Lampada ad Olio del Genio",
    "Il Busto di Nefertiti", "Il Disco di Nebra (Mappa Astronomica in Bronzo)", "La Maschera di Agamennone",
    "La Mummia di un Faraone Sconosciuto", "Un Vaso Canopo d'Alabastro con Geroglifici", "L'Anello dei Nibelunghi",
    "Il Corno di Orlando a Roncisvalle", "Lo Specchio Magico di Nostradamus", "Il Sigillo Reale di Re Salomone",
    "La Bussola d'Oro di Jack Sparrow", "L'Amuleto di Giada della Dinastia Ming", "La Corona d'Alloro d'Oro di Giulio Cesare",

    // --- Spionaggio, Guerra Fredda, Cyber-Tech & High-Tech ---
    "Valigetta Presidenziale coi Codici di Lancio Nucleare (Football)", "Microchip Prototipo Quantistico con IA Cosciente", "Microfilm Nascosto con i Nomi di Tutti gli Infiltrati",
    "Siero Sperimentale della Verità ad Iniezione Rapida", "Penna Laser Silenziata ad Alta Precisione", "Orologio Tattico con Trasmettitore Satellitare Criptato",
    "Antidoto Universale all'Arma Biologica Tossica", "Hard Disk Criptato a 4096-bit con Segreti di Stato", "Falso Passaporto Diplomatico con 5 Identità Multiple",
    "Matrici per Stampare Banconote da 100 Dollari Perfette", "Dispositivo EMP Portatile per Disattivare Tutta l'Elettronica", "Visore Notturno a Scansione Termica Sperimentale",
    "Frammento di Meteorite Radioattivo con Sostanza Aliena", "Microspia Audio Nascosta in un Bottone di Giacca", "Valigetta con Campioni di Plutonio Arricchito",
    "Macchina Cifratrice Enigma Militare Tedesca", "Drone Spia Invisibile a Forma di Insetto", "Dispositivo Jammer di Frequenze Radio e GPS",
    "Valigia Piena di Telefoni Usa-e-Getta Criptati", "Scanner Retinico Portatile Hackerato", "Valigetta con Fascicoli di Ricatto sui Capi di Stato",
    "Chiavetta USB con il Virus Informatico Stuxnet 2.0", "Chiave Cifrata Master del Sistema Satellitare Globale", "Cuffie con Rilevatore Vocale di Bugie",
    "Dispositivo di Intercettazione Laser per Finestre", "Ombrello con Punta Avvelenata alla Ricina", "Registratore a Nastro Clandestino del KGB",
    "Valigetta con Lingotti di Titanio Spaziale", "Scatola Nera di un Volo Segreto Scomparso", "Bussola Quantistica Anti-Tracciamento",

    // --- Gioielli, Bottini & Tesori Inestimabili ---
    "Il Diamante Hope / Zaffiro Blu Maledetto", "Lingotto d'Oro Massiccio con il Sigillo della Banca Centrale", "Collana di Diamanti della Regina Maria Antonietta",
    "Smeraldo Gigante di 500 Carati del Gran Mogol", "Rubino Sangue di Piccione dei Principi Birmani", "Valigia Metallica con 5 Milioni di Dollari in Banconote Segnate",
    "La Chiave d'Oro del Caveau di Massima Sicurezza a Zurigo", "Testamento Olografo Cifrato del Magnate Miliardario", "Quadro Inestimabile di Van Gogh Tagliato dalla Cornice",
    "Diamante Koh-i-Noor della Corona Britannica", "Cofanetto con Monete d'Oro dei Conquistadores Spagnoli", "Un Assegno Circolare in Bianco Firmato da un Oligarca",
    "Pietra Nera di Opale Gigante Australiana", "Pezzo Unico della Scacchiera di Cristallo di Boemia", "Collana di Perle Nere dei Mari del Sud",

    // --- Oggetti Strani, Fantascientifici & Bizzarri ---
    "Dispositivo di Cancellazione della Memoria (Neuralizzatore)", "Cubo Cosmico di Energia Inesauribile a Fusione Fredda", "Campione di Sangue Alieno Sigillato in Cryo-Capsula",
    "Macchina del Tempo Tascabile ad Ingranaggi Temporali", "Chiavetta USB contenente la Mappatura Completa di una Mente Umana", "Cristallo di Teletrasporto a Singolarità Quantistica",
    "Tuta Mimetica a Rifrazione Ottica per Invisibilità Totale", "Generatore Portatile di Micro-Gravità Zero", "Sintetizzatore Vocale Clonatore Istantaneo di Qualsiasi Voce",
    "Proiettore Olografico 3D di Emergenza con Messaggio dal Futuro", "Batteria ad Antimateria per Astronavi Interstellari", "Dispositivo Scanner di DNA Portatile Istantaneo",
    "Orologio che Ferma il Tempo per 10 Secondi", "Talismano con Frammento del Nucleo della Terra", "Prototipo di Guanto Cibernetico a Scarica Magnetica",
    "Cranio Cibernetico di un Androide del Futuro", "Sfera di Plasma Fluttuante Intelligente", "Dardo con Veleno Raro di Rana Dorata Amazzonica",
    "Mappa Olografica delle Grotte Sotterranee Segrete", "Siero per la Rigenerazione Cellulare Istantanea", "Telescopio Portatile a Raggi X per Pareti",
    "Cassa Sigillata con Scritta BIOHAZARD Livello 4", "Capsula di Ibernazione Criogenica Tascabile", "Chiave Criptografica del Multiverso"
  ]
};

// Funzione helper per ottenere una selezione casuale univoca
export function getRandomElements(array, count) {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}
