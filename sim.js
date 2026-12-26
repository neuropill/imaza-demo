// Données de démonstration, plan des rues, itinéraires et déplacement des taxis.
const Sim = (() => {
  const LANDMARKS = [
    { id: 'marche', n: 'Grand Marché', x: 584, y: 265 },
    { id: 'mosquee', n: 'Grande Mosquée', x: 2263, y: 898 },
    { id: 'hopital', n: 'Hôpital National', x: -1173, y: -40 },
    { id: 'univ', n: 'Université Abdou Moumouni', x: -1822, y: -1274 },
    { id: 'stade', n: 'Stade municipal', x: 519, y: -310 },
    { id: 'musee', n: 'Musée national', x: -508, y: -288 },
    { id: 'palais', n: 'Palais du 29 Juillet', x: -369, y: 1238 },
    { id: 'gandhi', n: 'Centre Mahatma Gandhi', x: -941, y: 80 },
    { id: 'gaweye', n: 'Hôtel Gaweye', x: -638, y: -586 },
  ];
  const PLACES = [
    ["Palais des congrès", -758, -465, "culture", 1],
    ["Petit Marché", -195, -11, "marche", 1],
    ["Assemblée nationale", 271, -288, "etat", 2],
    ["Marché de Katako", 487, 1106, "marche", 1],
    ["Marché de Boukoki", 660, 1736, "marche", 2],
    ["Stade Général Seyni Kountché", -336, 1460, "sport", 1],
    ["Pont Kennedy", -801, -962, "route", 1],
    ["Gare de Niamey", 2511, -1714, "gare", 2],
    ["Hôpital régional Poudrière", 2803, 11, "sante", 2],
    ["Maternité Issaka Gazobi", -54, -420, "sante", 2],
    ["Présidence", -1981, 199, "etat", 2],
    ["Primature", -1375, 221, "etat", 3],
    ["Hôtel de Ville", -336, -44, "etat", 2],
    ["Ministère des Finances", -617, 398, "etat", 3],
    ["Ministère du Plan", -1072, 277, "etat", 3],
    ["Ministère de l’Éducation nationale", -1797, 354, "etat", 3],
    ["Tribunal de commerce", -173, 1128, "etat", 3],
    ["Chambre de commerce", 184, -310, "etat", 3],
    ["BCEAO", -779, -33, "banque", 2],
    ["BOA, siège", -249, -476, "banque", 3],
    ["Sonibank", -303, -11, "banque", 4],
    ["Ecobank", 32, 210, "banque", 4],
    ["Place de la République", -768, 243, "parc", 3],
    ["Place Nelson Mandela", -1169, 144, "parc", 3],
    ["Place Thomas Sankara", 379, -686, "parc", 3],
    ["Place de l’Union Africaine", 2262, -1493, "parc", 3],
    ["Vallée Gountou Yéna", -465, 221, "parc", 3],
    ["Échangeur Diori Hamani", 779, 785, "route", 2],
    ["Échangeur des Martyrs", -487, -531, "route", 3],
    ["Rond-point de la Liberté", 238, 487, "route", 2],
    ["Rond-point du Grand Hôtel", -11, -896, "route", 3],
    ["Rond-point Hima Adamou", 509, -155, "route", 3],
    ["Rond-point El Nasr", -130, -365, "route", 3],
    ["Rond-point Ali Mossi", 390, 310, "route", 4],
    ["Rond-point Place Publique", 271, -520, "route", 4],
    ["Rond-point Alpha Oumarou Ismaël", 1883, 277, "route", 3],
    ["Rond-point Hamidou Dourfaye", -2186, 1172, "route", 3],
    ["Église Notre-Dame du Perpétuel Secours", -152, 420, "culte", 3],
    ["Mosquée du Château 1", -1786, 973, "culte", 3],
    ["Mosquée Tchana", 487, 807, "culte", 4],
    ["Mosquée Tondi Djingara", 1743, -509, "culte", 4],
    ["Grande Mosquée de Gamkalé", 1959, -2090, "culte", 3],
    ["Lycée Issa Korombé", -649, 575, "ecole", 2],
    ["Lycée Kassaï", 487, 984, "ecole", 3],
    ["Lycée Soni Ali Ber", 2533, 542, "ecole", 3],
    ["Lycée municipal", 2695, 1172, "ecole", 4],
    ["CEG 4", 2544, 55, "ecole", 4],
    ["École Diori Hamani", 682, 874, "ecole", 4],
    ["École Mission Canada", 2121, -664, "ecole", 4],
    ["Santé publique Damouré Zika", -1126, 44, "ecole", 4],
    ["Institut supérieur de santé publique", -1299, 88, "ecole", 4],
    ["Faculté des Lettres", -1937, -1239, "ecole", 3],
    ["Faculté des Sciences", -1678, -1272, "ecole", 3],
    ["Faculté d’Agronomie", -2176, -1504, "ecole", 3],
    ["École Normale Supérieure", -2143, -1183, "ecole", 4],
    ["EMIG", -2673, -1382, "ecole", 3],
    ["INJS", -1732, -1040, "ecole", 4],
    ["CSP Mara", -1937, 1482, "ecole", 4],
    ["EAMAC", -833, 1349, "ecole", 4],
    ["Clinique Magori", 1764, -1172, "sante", 3],
    ["Clinique Jean Kaba", -11, -796, "sante", 4],
    ["Clinique de la Paix", -1678, 1338, "sante", 4],
    ["Clinique Afoua", -1515, 1571, "sante", 4],
    ["CERMES", -1970, 1747, "sante", 4],
    ["Centre de la Drépanocytose", 54, -1172, "sante", 4],
    ["Santé intégrée de Boukoki", 877, 2101, "sante", 3],
    ["Dermato-Lèpre", 844, 2046, "sante", 4],
    ["Radisson Blu", -844, -122, "hotel", 2],
    ["Noom Hotel", -660, -221, "hotel", 3],
    ["Bravia Hotel", -1310, 863, "hotel", 3],
    ["Grand Hôtel du Niger", -162, -973, "hotel", 2],
    ["Hôtel Terminus", 195, -1128, "hotel", 3],
    ["Hôtel Ténéré", 1191, -641, "hotel", 3],
    ["Hôtel Sahel", 325, -1449, "hotel", 3],
    ["Soluxe Hôtel", -87, -509, "hotel", 4],
    ["Hôtel Tabakady", -97, 1405, "hotel", 4],
    ["Homeland Hôtel", -1797, 686, "hotel", 4],
    ["Amandine", -87, -122, "resto", 3],
    ["Côté Jardin", -1072, 675, "resto", 4],
    ["Mango Café", -1115, 918, "resto", 4],
    ["Le Pilier", -866, 575, "resto", 4],
    ["Dragon d’Or", 238, -785, "resto", 4],
    ["Lami Café", -1743, 1681, "resto", 4],
    ["Turkish Kitchen", -1115, 476, "resto", 4],
    ["Galaxie 227", -2208, 1018, "resto", 4],
    ["Niamey Mall", -509, 77, "marche", 3],
    ["Supermarché Azar", -1678, 664, "marche", 4],
    ["Orca", 595, -1051, "marche", 4],
    ["CCFN Jean Rouch", -487, -100, "culture", 2],
    ["Centre culturel américain", 1450, -265, "culture", 4],
    ["MJC Djado Sékou", 606, -465, "culture", 3],
    ["CanalOlympia Hippodrome", 2717, -1604, "culture", 3],
    ["Centre des métiers d’art", -422, -55, "culture", 4],
    ["Club des artistes Jean Baco", 141, 11, "culture", 4],
    ["Piscine olympique", 325, -1559, "sport", 3],
    ["Arène de Boukoki", 1212, 1593, "sport", 4],
    ["Sahel Sporting Club", 660, -332, "sport", 4],
    ["Académie des arts martiaux", -487, 1261, "sport", 3],
    ["Rimbo Transport", 1916, 2112, "gare", 2],
    ["STM Transport", 2078, 1958, "gare", 3],
    ["EMA Transport", 2089, 1825, "gare", 4],
    ["SNTV", 2132, -1980, "gare", 2],
    ["Sonef Transport", -216, 1869, "gare", 3],
    ["Azawad Transport", 2533, 918, "gare", 3],
    ["Arrêt Taroum", 1017, 1416, "gare", 4],
    ["Arrêt Hôpital National", -1223, 144, "gare", 4],
    ["Terminus du Campus", -1440, -1582, "gare", 3],
    ["Unicef", -1039, 918, "etat", 4],
    ["Maison des Nations Unies", -996, 752, "etat", 3],
    ["Ambassade de Belgique", -2132, 1371, "etat", 4],
    ["Ambassade de Turquie", -1645, -88, "etat", 4],
    ["Direction des douanes", -812, -199, "etat", 4],
    ["Nigelec", -1396, 575, "etat", 4],
    ["Château 1", -1775, 874, "route", 3],
    ["Château 3", 1840, -807, "route", 3],
    ["Cimetière chrétien", 552, -885, "culte", 4],
    ["Autorité du Bassin du Niger", -1126, -1460, "etat", 3],
    ["Plateau", -1461, 719, "quartier", 1],
    ["Boukoki", 963, 1825, "quartier", 1],
    ["Terminus", 162, -973, "quartier", 2],
    ["Zongo", -216, 277, "quartier", 2],
    ["Kalley Est", 1299, 221, "quartier", 2],
    ["Kalley Sud", 1569, -243, "quartier", 2],
    ["Kalley Centre", 714, -420, "quartier", 3],
    ["Abidjan", 1234, 830, "quartier", 2],
    ["Banizoumbou", 758, 420, "quartier", 3],
    ["Lacouroussou", 898, 77, "quartier", 2],
    ["Maourey", 108, 88, "quartier", 3],
    ["Deyzeibon", 162, 619, "quartier", 3],
    ["Gandatché", 465, 619, "quartier", 3],
    ["Madina", 2002, 1493, "quartier", 1],
    ["Bandabari", 2554, 1593, "quartier", 2],
    ["Issa Béri", -1093, 1725, "quartier", 2],
    ["Plateau 2", -2338, 1781, "quartier", 2],
    ["Nogaré", -2241, -763, "quartier", 1],
    ["Kombo", -1450, -144, "quartier", 2],
    ["Gamkallé", 1136, -1880, "quartier", 1],
    ["Nouveau Marché", 1829, -885, "quartier", 1],
    ["Cité Fayçal", 2381, -1272, "quartier", 2],
    ["Sabongari", 2425, -365, "quartier", 2],
    ["Baie d’Along", 1461, -476, "quartier", 3],
    ["Niamey Bas", 87, -1106, "quartier", 3],
    ["Corniche Yantala", -2684, 697, "quartier", 2],
    // Lieux ajoutés le 25-12-2026 : © les contributeurs d’OpenStreetMap (nom, x, y, genre, zoom, quartier)
    ["Cabinet Hippocrate", 1899, -1148, "sante", 4, "Nouveau Marché"],
    ["Cabinet ophtalmologique Lumière", 1531, -397, "sante", 4, "Baie d’Along"],
    ["Centre de Recherche Médicale et Sanitaire", -2510, 1596, "sante", 4, "Plateau 2"],
    ["Centre Médical Al-Fayçal", 881, 1825, "sante", 4, "Boukoki 1"],
    ["Centre National de Référence de la Drépanocytose", -17, -1104, "sante", 4, "Niamey-Bas"],
    ["Clinique Akika", -2577, 1250, "sante", 4, "Plateau 2"],
    ["Clinique Alissa", -823, 524, "sante", 4, "Zongo"],
    ["Clinique Baana", 1887, 708, "sante", 4, "Abidjan"],
    ["Clinique d’Iran", -2134, 1139, "sante", 4, "Tchana-Carré"],
    ["Clinique de la Cité", 2189, -1247, "sante", 4, "Cité Fayçal"],
    ["Clinique Omersa", 1081, 1118, "sante", 4, "Abidjan"],
    ["CSI de Boukoki 4", 1734, 2007, "sante", 4, "Boukoki 4"],
    ["CSI de Gamkalé", 1259, -1991, "sante", 4, "Gamkalley"],
    ["CSI la République", 207, -370, "sante", 4, "Kalley Centre"],
    ["Dispensaire Arewa", 1680, 1466, "sante", 4, "Madina"],
    ["Maternité Poudrière", 2795, 61, "sante", 4, "Poudrière"],
    ["Polyclinique Wangari", -310, 2070, "sante", 4, "Boukoki 3"],
    ["Pharmacie Arewa", 1206, 1955, "pharma", 4, "Boukoki 4"],
    ["Pharmacie Banizoumbou", 668, 666, "pharma", 4, "Banizoumbou"],
    ["Pharmacie Canada", 1901, -542, "pharma", 4, "Nouveau Marché"],
    ["Pharmacie Centrale 2", -48, 113, "pharma", 4, "Maourey"],
    ["Pharmacie Château 1", -1700, 889, "pharma", 4, "Château 1"],
    ["Pharmacie Cité Fayçal", 2400, -1132, "pharma", 4, "Cité Fayçal"],
    ["Pharmacie Collège Mariama", 2513, -88, "pharma", 4, "Sabongari"],
    ["Pharmacie de Gamkalé", 1160, -2110, "pharma", 4, "Gamkalley"],
    ["Pharmacie de l’Hôpital", -1223, -5, "pharma", 3, "Kombo"],
    ["Pharmacie de l’Indépendance", 1050, 484, "pharma", 4, "Balafon"],
    ["Pharmacie de l’OUA", 2594, -686, "pharma", 4, "Sabongari"],
    ["Pharmacie de la Croix Rouge", 249, -479, "pharma", 4, "Kalley Centre"],
    ["Pharmacie de Liberté", 166, 619, "pharma", 4, "Deyzeibon"],
    ["Pharmacie des Arènes", 2848, 217, "pharma", 4, "Poudrière"],
    ["Pharmacie des Écoles Missions", -276, 93, "pharma", 4, "Zongo"],
    ["Pharmacie Deyzeibon", 3, 967, "pharma", 4, "Deyzeibon"],
    ["Pharmacie du 2ème Arrondissement", 1495, 504, "pharma", 4, "Balafon"],
    ["Pharmacie du Carrefour 6ème", 1920, -1216, "pharma", 4, "Nouveau Marché"],
    ["Pharmacie du Collège Lako", 1020, 1377, "pharma", 4, "Boukoki 1"],
    ["Pharmacie du Complexe", 2452, 982, "pharma", 4, "Bandabari"],
    ["Pharmacie du Grand Marché", 540, 102, "pharma", 4, "Lacouroussou"],
    ["Pharmacie du Lako", 925, 1129, "pharma", 4, "Abidjan"],
    ["Pharmacie du Nouveau Marché", 1565, -990, "pharma", 4, "Nouveau Marché"],
    ["Pharmacie du Point D", -1466, 616, "pharma", 4, "Plateau"],
    ["Pharmacie du Rond Point", -861, 350, "pharma", 4, "Zongo"],
    ["Pharmacie du Temple", 1150, -329, "pharma", 4, "Baie d’Along"],
    ["Pharmacie du Ténéré", 1280, -663, "pharma", 4, "Baie d’Along"],
    ["Pharmacie El Nasr", -117, -399, "pharma", 4, "Maourey"],
    ["Pharmacie Kassai", 448, 847, "pharma", 4, "Gandatché"],
    ["Pharmacie la Référence", -1370, 27, "pharma", 4, "Kombo"],
    ["Pharmacie Mali Béro", -546, 1842, "pharma", 4, "Issa Béri"],
    ["Pharmacie Massara", 2842, -261, "pharma", 4, "Poudrière"],
    ["Pharmacie Nour", 1573, 1155, "pharma", 4, "Abidjan"],
    ["Pharmacie ONPPC", -1234, 36, "pharma", 4, "Kombo"],
    ["Pharmacie Populaire Soni", 1148, 682, "pharma", 4, "Balafon"],
    ["Pharmacie Terminus", 125, -1091, "pharma", 4, "Niamey-Bas"],
    ["Pharmacie Vogues", -601, 1487, "pharma", 4, "Issa Béri"],
    ["Marché Adiko", 675, 78, "marche", 3, "Lacouroussou"],
    ["Marché Assalam", 2343, -9, "marche", 3, "Sabongari"],
    ["Marché Coulbagou Haoussa", 549, 514, "marche", 3, "Gandatché"],
    ["Marché Dogonaï", 521, 551, "marche", 3, "Gandatché"],
    ["Marché Dubaï", 310, 333, "marche", 3, "Gandatché"],
    ["Marché Tagabati", 388, 151, "marche", 3, "Maourey"],
    ["Nouveau Marché", 1848, -702, "marche", 3, "Nouveau Marché"],
    ["CEG 1 Centre", 292, -185, "ecole", 4, "Maourey"],
    ["CEG 2", 1837, -333, "ecole", 4, "Kalley Sud"],
    ["CEG 3 Hima Yankori", 1984, -192, "ecole", 4, "Kalley Sud"],
    ["CEG 5 Franco-Arabe", -1221, 1327, "ecole", 4, "Issa Béri"],
    ["CEG 6 Yantala", -2042, 1744, "ecole", 4, "Plateau 2"],
    ["CEG 7 Yantala", -2236, 1637, "ecole", 4, ""],
    ["CEG Banizoumbou", 434, 985, "ecole", 4, "Banizoumbou"],
    ["CEG Plateau", -1945, 1383, "ecole", 4, "Tchana-Carré"],
    ["Centre Régional AGRHYMET", -1212, -1779, "ecole", 4, "Banguisto"],
    ["Collège et Lycée d’Application Bilingue", -70, 459, "ecole", 4, "Zongo"],
    ["Dan Fodio Collège et Lycée", -2366, 2099, "ecole", 4, "Plateau 2"],
    ["EAMAC, École Africaine de la Météorologie et de l’Aviation Civile", -755, 852, "ecole", 4, "Plateau"],
    ["FSEJ, Faculté des Sciences Économiques et Juridiques", 1765, -229, "ecole", 4, "Kalley Sud"],
    ["Institut Africain d’Informatique", -1955, 1203, "ecole", 4, "Tchana-Carré"],
    ["Institut de Recherche en Sciences Humaines", -270, -119, "ecole", 4, "Maourey"],
    ["Institut National de la Jeunesse, des Sports et de la Culture", -1695, -1006, "ecole", 4, "Nogaré"],
    ["Institut Pratique des Hautes Études Commerciales", 1594, 58, "ecole", 4, "Kalley Sud"],
    ["Institut Supérieur Askia Mohamed", 985, 1263, "ecole", 4, "Boukoki 1"],
    ["Institut Supérieur des Télécommunications", -556, 945, "ecole", 4, "Liberté"],
    ["Lycée Abaché Chaibou", 2690, 1169, "ecole", 4, "Bandabari"],
    ["Lycée Couronne Nord", 2603, 1886, "ecole", 4, ""],
    ["Lycée La Fontaine", -1179, 802, "ecole", 4, "Plateau"],
    ["Lycée Yasmina", -2598, 1994, "ecole", 4, "Plateau 2"],
    ["Université Islamique au Niger, section filles", -2784, 1718, "ecole", 3, "Plateau 2"],
    ["Université Tunisienne Internationale", -801, -312, "ecole", 3, "Kombo"],
    ["École Nationale d’Administration et de Magistrature", -632, 1060, "ecole", 4, "Plateau"],
    ["École Nationale de la Statistique", -1944, 572, "ecole", 4, "Château 1"],
    ["Mosquée Abi Oubeida", 715, 1937, "culte", 4, "Boukoki 1"],
    ["Mosquée Agro", -1878, -1503, "culte", 4, "Banguisto"],
    ["Mosquée Almahjir", 1072, 2038, "culte", 4, "Boukoki 2"],
    ["Mosquée Almoustapha", -1560, -1339, "culte", 4, "Banguisto"],
    ["Mosquée Attaqwa", 1968, -623, "culte", 4, "Nouveau Marché"],
    ["Mosquée Ben Wakass", 1323, 931, "culte", 4, "Abidjan"],
    ["Mosquée Bilal Ibn Rabah", 2132, -1102, "culte", 4, "Cité Fayçal"],
    ["Mosquée CFPT Gamkalley", 1894, -1903, "culte", 4, "Gamkalley"],
    ["Mosquée Cheick Imam Ibn Hambali", 836, 572, "culte", 4, "Banizoumbou"],
    ["Mosquée Cité Mère", -1469, -1332, "culte", 4, "Banguisto"],
    ["Mosquée Commune 3", 2308, -958, "culte", 4, "105 logements"],
    ["Mosquée Elh. Suisse", 1142, 1986, "culte", 4, "Boukoki 2"],
    ["Mosquée ENS", -2218, -1318, "culte", 4, "Nogaré"],
    ["Mosquée FAST", -1779, -1188, "culte", 4, "Nogaré"],
    ["Mosquée FSJP", -2416, -1150, "culte", 4, "Nogaré"],
    ["Mosquée Kalifa Saoud Ibrahim", -170, 2046, "culte", 4, "Boukoki 3"],
    ["Mosquée Malam Maazou", 1004, 1889, "culte", 4, "Boukoki 1"],
    ["Mosquée Moussa Souleymane", 1129, 1704, "culte", 4, "Boukoki 4"],
    ["Mosquée Moustâche", 1084, 1939, "culte", 4, "Boukoki 2"],
    ["Mosquée Nowaré", -2648, -532, "culte", 4, "Nogaré"],
    ["Djoliba Lodge", 82, -742, "hotel", 4, "Terminus"],
    ["Homeland Hôtel", -1206, 569, "hotel", 4, "Plateau"],
    ["Hôtel du Centre", 1031, -248, "hotel", 4, "Stade"],
    ["Hôtel Le Châteaulet", 2568, 213, "hotel", 4, "Sabongari"],
    ["Hôtel le Damsi", -335, -580, "hotel", 4, "Terminus"],
    ["Hôtel Maourey", 59, 164, "hotel", 4, "Maourey"],
    ["Hôtel Moustache", 1794, 297, "hotel", 4, "Kalley Est"],
    ["Hôtel Restaurant le Watta", -142, 1206, "hotel", 4, "Liberté"],
    ["Hôtel Résidence Sahaland", 429, -1315, "hotel", 4, "Niamey-Bas"],
    ["Nikki Hôtel", -1970, 1686, "hotel", 4, "Plateau 2"],
    ["Soluxe Hôtel Niamey", 904, -1723, "hotel", 4, "Gamkalley Sébanguey"],
    ["Windi Lodge", -1353, 905, "hotel", 4, "Plateau"],
    ["Agence de Promotion du Tourisme du Niger", -42, -818, "etat", 4, "Terminus"],
    ["ANSI, Agence Nationale pour la Société de l’Information", -1914, 573, "etat", 4, "Château 1"],
    ["Centre de Traitement et d’Édition du Permis de Conduire", -612, 2002, "etat", 4, "Issa Béri"],
    ["Centre des Impôts Wadata", 2835, -162, "etat", 4, ""],
    ["Centre National des Oeuvres Universitaires", -1367, -1482, "etat", 4, "Banguisto"],
    ["CNSS, Caisse Nationale de Sécurité Sociale", 76, -619, "etat", 4, "Terminus"],
    ["Commissariat Boukoki", 633, 1711, "etat", 4, "Boukoki 1"],
    ["Commissariat Central", 442, -742, "etat", 4, "Terminus"],
    ["Commissariat de Police Yantala", -2676, 1767, "etat", 4, "Yantala Bas"],
    ["Commissariat Petit Marché", -148, 64, "etat", 4, "Zongo"],
    ["Commissariat Socogem (Grand Marché)", 628, 222, "etat", 4, "Banizoumbou"],
    ["Commissariat Spécial de Police", -169, 1398, "etat", 4, "Boukoki 3"],
    ["Conseil National des Droits de l’Homme", -334, -722, "etat", 4, "Terminus"],
    ["Conseil National des Usagers du Transport", 940, -493, "etat", 4, "Stade"],
    ["Conseil Supérieur de la Communication", -1815, 375, "etat", 4, "Château 1"],
    ["Cour de Cassation", 2370, -1811, "etat", 4, "Cité Fayçal"],
    ["Direction de la Protection Civile", -1305, 575, "etat", 4, "Plateau"],
    ["Direction des Impôts", -34, -329, "etat", 4, "Maourey"],
    ["Direction Générale de la Poste", -794, 296, "etat", 4, "Zongo"],
    ["Direction Générale des Impôts", -838, 255, "etat", 4, "Zongo"],
    ["Direction Régionale de la Santé Publique", 162, -503, "etat", 4, "Terminus"],
    ["Fonds d’Entretien Routier", 756, -1111, "etat", 4, "Terminus"],
    ["Gouvernorat de Niamey", 600, -1586, "etat", 4, "Niamey-Bas"],
    ["Groupement des Sapeurs-Pompiers", 1856, 1053, "etat", 4, "Madina"],
    ["HAPDP, Haute Autorité de Protection des Données", 1334, 90, "etat", 4, "Kalley Est"],
    ["Hôtel des Postes", 308, -438, "etat", 4, "Kalley Centre"],
    ["INS, Institut National de la Statistique", -1945, 546, "etat", 4, "Château 1"],
    ["Inspection Régionale du Travail", -46, -617, "etat", 4, "Terminus"],
    ["Loterie Nationale du Niger", -249, -426, "etat", 4, "Maourey"],
    ["Mairie, commune 3", 2358, -979, "etat", 4, "105 logements"],
    ["Ministère de l’Action Humanitaire et de la Gestion des Catastrophes", -1373, 709, "etat", 3, "Plateau"],
    ["Ministère de l’Agriculture et de l’Élevage", 264, -570, "etat", 3, "Terminus"],
    ["Ministère de l’Enseignement Supérieur", -1076, 210, "etat", 3, "Kombo"],
    ["Ministère de l’Environnement", 251, -603, "etat", 3, "Terminus"],
    ["Ministère de l’Hydraulique et de l’Assainissement", -1256, 249, "etat", 3, "Kombo"],
    ["Ministère de l’Urbanisme et de l’Habitat", -1129, 193, "etat", 3, "Kombo"],
    ["Ministère de l’Équipement", -1191, 270, "etat", 3, "Kombo"],
    ["Ministère de la Communication, des Postes et de l’Économie Numérique", -811, 305, "etat", 3, "Zongo"],
    ["Ministère de la Fonction Publique", 97, -624, "etat", 3, "Terminus"],
    ["Ministère de la Formation Professionnelle et de l’Emploi", -890, 1425, "etat", 3, "Issa Béri"],
    ["Ministère de la Jeunesse, des Sports et de la Culture", -470, 1679, "etat", 3, "Issa Béri"],
    ["Ministère de la Justice", -459, 1984, "etat", 3, "Issa Béri"],
    ["Ministère de la Promotion de la Femme et de la Protection de l’Enfant", -154, -525, "etat", 3, "Terminus"],
    ["Ministère de la Santé (Château 1)", -1793, 809, "etat", 3, "Château 1"],
    ["Ministère de la Santé Publique", -1675, 328, "etat", 3, "Kombo"],
    ["Ministère des Affaires Étrangères", -1595, 205, "etat", 3, "Kombo"],
    ["Ministère des Mines, de l’Énergie et du Pétrole", -460, -531, "etat", 3, "Terminus"],
    ["Ministère des Transports", 75, -579, "etat", 3, "Terminus"],
    ["NIGELEC, agence Boukoki", 1061, 1959, "etat", 4, "Boukoki 2"],
    ["NIGELEC, agence Château", 2432, 366, "etat", 4, "Sabongari"],
    ["NIGELEC, siège", -965, 396, "etat", 4, "Plateau"],
    ["Niger Poste Agence de Balafon", 1160, 381, "etat", 4, "Balafon"],
    ["Office National des Ressources Minières", -460, -525, "etat", 4, "Terminus"],
    ["OPVN", -313, 47, "etat", 4, "Zongo"],
    ["Palais de Justice", -725, 305, "etat", 4, "Zongo"],
    ["Sapeurs Pompiers - Nouveau Marché", 1373, -935, "etat", 4, "Nouveau Marché"],
    ["Service de la Poste Agence de Plateau", -823, 172, "etat", 4, "Zongo"],
    ["Service des Domaines et du Cadastre", -920, 241, "etat", 4, "Kombo"],
    ["Trésorerie Nationale", -636, 211, "etat", 4, "Zongo"],
    ["État civil, commune 3", 1648, -623, "etat", 4, "Baie d’Along"],
    ["Nizar Transport Voyageurs", 2208, 1474, "gare", 4, "Madina"],
    ["Sonef, agence Couronne Nord", 2125, 1910, "gare", 4, "Couronne Nord"],
    ["Tilemsi Transport", 1847, 1809, "gare", 4, "Madina"],
    ["Ader Station Service", 1003, 1331, "station", 4, "Boukoki 1"],
    ["Station Algabit", -68, 883, "station", 4, "Liberté"],
    ["Station Ola Energy, Cité Fayçal", 2366, -829, "station", 4, "Cité Fayçal"],
    ["Station Total Zabarkan", 2850, -459, "station", 4, "Poudrière"],
    ["Total Centre", 149, -125, "station", 4, "Maourey"],
    ["Total Grande Prière", 2417, 1014, "station", 4, "Bandabari"],
    ["Total Kalley Nord", 1525, 470, "station", 4, "Balafon"],
    ["Total Madina", 2116, 2067, "station", 4, "Madina"],
    ["Total Soni", 1071, 672, "station", 4, "Balafon"],
  ].map(([n, x, y, g, v, q], i) => ({ id: 'l' + i, n, x, y, g, v, q })); // vrais lieux : OpenStreetMap et Overture, voir outils/lieux.py
  const place = id => LANDMARKS.find(l => l.id === id) || PLACES.find(l => l.id === id);
  // Chauffeurs fictifs. m : 's' course seule, 'p' course partagée.
  const T = [
    ['Moussa Abdou', '8T 4821', 's', [4.9, 4.8, 5, 4.9], 1284, 11, 'kufi', 'Je conduis à Niamey depuis onze ans. Je connais les raccourcis de Yantala jusqu’à la rive droite.', ['Lutte traditionnelle', 'Thé entre amis', 'Mécanique'], ['Haoussa', 'Zarma', 'Français']],
    ['Aïchatou Harouna', '8T 1937', 's', [5, 5, 4.9, 4.8], 962, 6, 'hijab', 'Beaucoup de familles m’appellent pour rentrer le soir. Chez moi, on roule doucement.', ['Cuisine', 'Football', 'Couture'], ['Zarma', 'Français']],
    ['Ibrahim Soumana', '8T 3056', 'p', [4.7, 4.5, 4.9, 4.8], 2140, 15, 'turban', 'Toujours de bonne humeur, même aux heures de pointe.', ['Musique', 'Élevage'], ['Zarma', 'Haoussa', 'Français']],
    ['Seydou Issoufou', '8T 7712', 'p', [4.6, 4.7, 4.6, 4.9], 1533, 9, 'cap', '', [], ['Haoussa', 'Français']],
    ['Hamidou Garba', '8T 2648', 's', [4.8, 4.9, 4.7, 4.7], 804, 5, 'short', 'Voiture lavée chaque matin. Eau fraîche à bord.', ['Basket', 'Photographie'], ['Haoussa', 'Français', 'Anglais']],
    ['Boubacar Hassane', '8T 5190', 'p', [4.4, 4.2, 4.6, 4.5], 688, 4, 'kufi', '', [], ['Zarma', 'Français']],
    ['Oumarou Djibo', '8T 8023', 'p', [4.8, 4.6, 4.8, 5], 3012, 21, 'turban', 'Vingt et un ans de taxi. Je suis du quartier Boukoki.', ['Jardinage', 'Radio'], ['Zarma', 'Haoussa']],
    ['Salissou Mamane', '8T 6374', 's', [4.7, 4.8, 4.8, 4.6], 1120, 8, 'cap', '', [], ['Haoussa', 'Français']],
    ['Idrissa Seyni', '8T 9405', 'p', [4.5, 4.4, 4.7, 4.6], 517, 3, 'short', 'Je prépare un diplôme de commerce le soir.', ['Lecture', 'Course à pied'], ['Français', 'Zarma', 'Anglais']],
    ['Rabiou Sani', '8T 1268', 's', [4.9, 4.7, 4.8, 4.9], 1876, 13, 'kufi', '', [], ['Haoussa', 'Français']],
    ['Mariama Boureima', '8T 7081', 's', [4.9, 5, 5, 4.9], 431, 2, 'hijab', 'Première femme taxi de ma famille, et fière de l’être.', ['Danse', 'Voyages'], ['Zarma', 'Français']],
    ['Laouali Tanko', '8T 3349', 'p', [4.6, 4.3, 4.7, 4.7], 2235, 17, 'turban', '', [], ['Haoussa']],
    ['Adamou Kimba', '8T 5527', 'p', [4.7, 4.6, 4.5, 4.8], 941, 7, 'cap', '', [], ['Zarma', 'Français']],
    ['Souleymane Ide', '8T 4410', 's', [4.8, 4.7, 4.9, 4.8], 1402, 10, 'short', '', [], ['Zarma', 'Français']],
    ['Mahamane Bako', '8T 6893', 'p', [4.5, 4.6, 4.6, 4.4], 760, 5, 'kufi', '', [], ['Haoussa', 'Français']],
    ['Yacouba Amadou', '8T 2175', 's', [4.6, 4.8, 4.7, 4.9], 1655, 12, 'turban', '', [], ['Zarma', 'Haoussa']],
    ['Issa Moumouni', '8T 8836', 'p', [4.8, 4.5, 4.9, 4.7], 1218, 8, 'cap', '', [], ['Français', 'Zarma']],
    ['Nouhou Saley', '8T 9950', 's', [4.7, 4.9, 4.6, 4.8], 589, 4, 'short', '', [], ['Haoussa', 'Français']],
    // Particuliers fictifs : modèle et couleur de leur voiture en plus
    ['Abdoulaye Maïga', '8B 2190', 's', [4.9, 5, 4.9, 4.8], 342, 1, 'm190', 'Ma Mercedes a trente-huit ans et elle est entretenue comme au premier jour.', ['Voitures anciennes', 'Football'], ['Zarma', 'Français'], 'beige'],
    ['Halimatou Oumarou', '8C 4417', 'p', [4.8, 4.9, 5, 4.8], 187, 1, 'rav4', 'Je prends des passagers sur mon trajet du bureau, matin et soir.', ['Lecture', 'Cuisine'], ['Haoussa', 'Français'], 'gris'],
    ['Ismaël Daouda', '8A 7352', 's', [4.7, 4.6, 4.8, 4.9], 264, 1, 'corolla', '', [], ['Zarma', 'Français'], 'argent'],
    ['Hassane Alfari', '8B 6608', 's', [4.8, 4.5, 4.8, 4.9], 98, 1, 'hilux', 'Pratique si tu as des bagages ou des sacs du marché.', ['Élevage'], ['Haoussa', 'Zarma'], 'blanc'],
    ['Ramatou Hamani', '8D 1583', 'p', [4.9, 4.8, 5, 4.8], 151, 1, 'i10', '', [], ['Français', 'Zarma'], 'rouge'],
    ['Ousmane Karimou', '8C 9026', 's', [5, 5, 4.9, 4.7], 76, 2, 'prado', 'Voiture climatisée, conduite tranquille.', ['Voyages'], ['Français', 'Haoussa', 'Anglais'], 'noir'],
    ['Aboubacar Souley', '8A 3871', 'p', [4.6, 4.4, 4.7, 4.8], 203, 1, 'p406', '', [], ['Haoussa', 'Français'], 'vert'],
    ['Nana Firdaous Ali', '8D 5240', 's', [4.8, 4.9, 4.9, 4.9], 119, 1, 'duster', '', [], ['Haoussa', 'Français'], 'orange'],
    ['Tahirou Boubé', '8B 7719', 'p', [4.7, 4.5, 4.9, 4.8], 410, 2, 'hiace', 'Idéal pour un groupe ou une famille.', ['Musique', 'Thé entre amis'], ['Zarma', 'Haoussa', 'Français'], 'blanc'],
    ['Zakari Yaou', '8C 1364', 's', [4.6, 4.9, 4.7, 4.7], 88, 1, 'e36', '', [], ['Haoussa', 'Français'], 'bleu'],
    // Luxe : la voiture est à un propriétaire, conduite par un chauffeur
    ['Souleymane Idé', '8A 9318', 's', [5, 5, 5, 4.9], 58, 1, 'classes', 'Costume, eau fraîche et climatisation à bord.', [], ['Français', 'Haoussa', 'Anglais'], 'noir'],
    ['Rachida Abdou', '8B 5074', 's', [5, 4.9, 5, 4.9], 41, 1, 'range', 'Mariages, aéroport, rendez-vous importants.', [], ['Français', 'Zarma', 'Anglais'], 'blanc'],
    ['Moctar Kimba', '8D 8862', 's', [4.9, 5, 4.9, 5], 66, 1, 'lc300', 'À l’aise en ville comme sur la piste.', [], ['Haoussa', 'Zarma', 'Français'], 'noir'],
    ['Alassane Dodo', '8A 1027', 's', [5, 5, 5, 5], 23, 1, 'rolls', 'Pour un mariage ou un grand jour. Gants blancs, tapis rouge sur demande.', [], ['Français', 'Haoussa', 'Anglais'], 'nacre'],
    ['Hadiza Maman', '8C 6345', 's', [4.9, 5, 5, 4.9], 37, 1, 'gclass', 'Conduite souple, même en grand 4x4.', [], ['Français', 'Haoussa'], 'mat'],
    ['Seydou Garba', '8B 4406', 's', [5, 4.9, 5, 5], 52, 1, 'lexus', 'Sièges en cuir et wifi à bord.', [], ['Zarma', 'Français', 'Anglais'], 'champagne'],
    // Motos : un conducteur casqué, un seul passager, un casque prêté
    ['Ibrahim Moussa', '8M 2371', 's', [4.9, 4.9, 4.8, 4.9], 512, 3, 'moto', 'Je prête toujours un casque propre.', [], ['Haoussa', 'Français'], 'bleu'],
    ['Nafiou Seybou', '8M 4096', 's', [4.7, 4.8, 4.9, 4.8], 348, 2, 'moto', '', [], ['Zarma', 'Haoussa', 'Français'], 'bleu'],
    ['Hamza Oumarou', '8M 1854', 's', [4.8, 4.7, 4.8, 5], 930, 6, 'moto', 'Je roule doucement, surtout avec un passager.', [], ['Haoussa'], 'bleu'],
    ['Zeinabou Alio', '8M 5530', 's', [5, 4.9, 5, 4.9], 164, 1, 'moto', 'Les femmes voyagent tranquilles avec moi.', [], ['Zarma', 'Français'], 'bleu'],
  ].map((a, i) => ({
    kind: i < 18 ? 'taxi' : i > 33 ? 'moto' : 'part', lux: { rolls: 3, gclass: 1.4 }[a[6]] || +(i > 27 && i < 34), vol: i % 3 !== 1 && i < 34, car: i < 18 ? 'compact' : a[6], col: a[10] || 'blanc',
    i, name: a[0], plate: a[1], mode: a[2], mode0: a[2], crit: a[3], rides: a[4], years: a[5], bio: a[7], likes: a[8], langs: a[9],
    num: String(1040 + i * 137), photos: [], real: i < 18 ? [0, 1].map(k => `photos/t${i}-${k}.jpg`) : i > 33 ? ['photos/moto.jpg'] : [`photos/v${i}.jpg`], plate0: a[1], suspended: false, online: true, x: 0, y: 0, a: 0, path: null, d: 0, v: 9 + (i * 7) % 6,
    reviews: [
      { who: 'Fatouma', s: 5, t: ['Conduite très calme, je recommande.', 'Il m’a attendue sans se plaindre.', 'Voiture propre et prix respecté.'][i % 3] },
      { who: 'Abdoul', s: 5, t: ['Arrivé vite au Grand Marché.', 'Très poli, il connaît bien la ville.', 'Bonne discussion en route.'][(i + 1) % 3] },
      { who: 'Zeinabou', s: 4, t: ['Un peu de musique forte, sinon parfait.', 'Bien, mais beaucoup de circulation.', 'Rien à dire, course correcte.'][(i + 2) % 3] },
    ],
  }));
  const note = t => t.crit.reduce((a, b) => a + b) / t.crit.length;

  // --- Plan des rues : chaque rue a son sens, sa largeur et ses voies (à droite, comme au Niger) ---
  const VIT = [7.5, 9, 11.5, 14.5, 18, 20], PAS = 2; // vitesse (m/s) selon l'importance de la rue ; pas des points d'anticipation
  let city, E = [], N = [], poids = [], total = 0;
  const { hypot, atan2, sin, cos, min, max, abs, sqrt, PI, ceil } = Math, ang = a => atan2(sin(a), cos(a));
  let graine = 7; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  function init(c) {
    city = c; const q = new Int16Array(Uint8Array.from(atob(c.g), x => x.charCodeAt(0)).buffer);
    for (let i = 0; i < q.length;) {
      const f = q[i + 2], m = q[i + 4] & 255, r = { a: q[i], b: q[i + 1], cls: f & 7, ow: f >> 3 & 1, rg: (f >> 5) - 1, name: c.names[q[i + 3]], w: (q[i + 4] >> 8) / 10, pts: [], h: null, cum: [0], len: 0 }; i += 5;
      for (let j = 0; j < m; j++, i += 2) r.pts.push([q[i] / 8, q[i + 1] / 8]);
      if (f & 16) { r.h = []; for (let j = 0; j < m; j++) r.h.push(q[i++] / 100); }
      for (let j = 1; j < m; j++) r.cum.push(r.cum[j - 1] + max(.01, hypot(r.pts[j][0] - r.pts[j - 1][0], r.pts[j][1] - r.pts[j - 1][1]))); r.len = r.cum[m - 1];
      const k = E.push(r) - 1; for (const [n, p, e] of [[r.a, r.pts[0], 2 * k], [r.b, r.pts[m - 1], 2 * k + 1]]) { const o = N[n] ||= { x: p[0], y: p[1], out: [], in: [], deg: 0, r: 0 }; o.deg++; o.r = max(o.r, r.w); if (!(e & 1) || !r.ow) o.out.push(e); if (e & 1 || !r.ow) o.in.push(e ^ 1); }
    }
    const nd = c.nd || []; for (let i = 0; i < nd.length; i += 2) if (N[nd[i]]) N[nd[i]].g = nd[i + 1] / 10; c.roads = E; N.forEach(n => { n.r = n.deg < 3 && !n.g ? 2.5 : min(22, n.r + 3.4 + (n.g || 0)); });
    // garde le réseau où l'on peut aller partout et revenir en respectant les sens uniques
    const voit = (s, k, b) => { const F = new Uint8Array(N.length), P = [s]; F[s] = 1; while (P.length) for (const e of N[P.pop()][k]) { const r = E[e >> 1], v = b === (e & 1) ? r.b : r.a; if (!F[v]) { F[v] = 1; P.push(v); } } return F; };
    let s = 0, b = 1e9; N.forEach((n, i) => { const d = hypot(n.x - 238, n.y - 487) + (n.deg < 3 ? 1e4 : 0); if (d < b) { b = d; s = i; } }); const F1 = voit(s, 'out', 0), F2 = voit(s, 'in', 1); N.forEach((n, i) => { n.ok = F1[i] && F2[i]; });
    E.forEach((r, k) => { r.ok = N[r.a].ok && N[r.b].ok; total += r.ok && !r.h ? r.len * [.16, .4, 1, 1.7, 2.2, 2.4][r.cls] : 0; poids[k] = total; });
    T.forEach((t, i) => { const R = 330 + i * 85, A = i * 2.4; t.id = i; t.L = 4.3; t.E = 2.6; const n = i < 5 ? near(519 + cos(A) * (330 + i * 130), -310 + sin(A) * (330 + i * 130)) : near(cos(A) * R * 1.3, sin(A) * R); errer(t, n); });
  }
  // --- Un arrêt : un endroit précis au bord d'une rue (rue * 1024 + position le long de la rue) ---
  function near(x, y) {
    let b = 1e9, n = 0; for (let k = 0; k < E.length; k++) {
      const r = E[k]; if (!r.ok || r.h || r.rg >= 0 || r.len < 22) continue; const P = r.pts, o = r.len < 60 ? 8 : 0; if (hypot(P[0][0] - x, P[0][1] - y) - r.len > b) continue;
      for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], L = r.cum[i] - r.cum[i - 1], t = max(0, min(1, ((x - P[i - 1][0]) * dx + (y - P[i - 1][1]) * dy) / (L * L))), d = hypot(x - P[i - 1][0] - dx * t, y - P[i - 1][1] - dy * t) + o; if (d < b) { b = d; const m = min(r.len * .45, 20); n = k * 1024 + Math.round(max(m, min(r.len - m, r.cum[i - 1] + L * t)) / r.len * 1023); } }
    }
    return n;
  }
  const node = n => { const r = E[n >> 10], p = sur(2 * (n >> 10), (n & 1023) / 1023 * r.len, 0); return [p[0], p[1]]; };
  // Nom de la rue la plus proche d'un point
  function rue(x, y) {
    let n = '', b = 220; for (const r of E) { if (!r.name) continue; const P = r.pts; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = hypot(x - ax - dx * k, y - ay - dy * k); if (d < b) { b = d; n = r.name; } } }
    return n;
  }
  // Point d'une rue parcourue dans le sens e, à la distance s, décalé de o mètres vers la droite
  function sur(e, s, o) {
    const r = E[e >> 1], P = r.pts, C = r.cum; if (e & 1) s = r.len - s; let i = 1; while (i < P.length - 1 && C[i] < s) i++;
    const a = P[i - 1], b = P[i], L = C[i] - C[i - 1], k = (s - C[i - 1]) / L, g = e & 1 ? -1 : 1, dx = (b[0] - a[0]) / L * g, dy = (b[1] - a[1]) / L * g;
    return [a[0] + (b[0] - a[0]) * k + dy * o, a[1] + (b[1] - a[1]) * k - dx * o, r.h ? r.h[i - 1] + (r.h[i] - r.h[i - 1]) * k : 0, dx, dy];
  }
  const bout = e => e & 1 ? E[e >> 1].a : E[e >> 1].b, debut = e => bout(e ^ 1), tour = (e, f) => { const a = sur(e, E[e >> 1].len - .01, 0), b = sur(f, .01, 0); return ang(atan2(b[4], b[3]) - atan2(a[4], a[3])); };
  // Voies d'une rue, de la droite vers la gauche (décalage par rapport au milieu)
  const voies = e => { const r = E[e >> 1], w = r.w; return r.ow ? r.rg >= 0 ? [w * .34] : w >= 2.9 ? [w * .5, -w * .5] : [0] : w >= 6 ? [w * .75, w * .25] : [w * .5]; };
  const marge = (e, fin) => { const r = E[e >> 1], a = N[debut(e)].r, b = N[bout(e)].r, k = min(1, r.len * .92 / (a + b)); return fin ? r.len - b * k : a * k; };

  // --- Itinéraire : A* en temps, sens uniques respectés, demi-tours évités ---
  function chemin(deps, fin) { // deps : [[rue orientée, mètres restants], …]
    const kb = fin >> 10, sb = (fin & 1023) / 1023 * E[kb].len, [bx, by] = node(fin), g = new Map(), de = new Map(), clos = new Set(), T = [];
    const mets = x => { T.push(x); let i = T.length - 1; while (i) { const p = (i - 1) >> 1; if (T[p][0] <= T[i][0]) break; [T[p], T[i]] = [T[i], T[p]]; i = p; } };
    const prends = () => { const t = T[0], l = T.pop(); if (T.length) { T[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= T.length) break; if (c + 1 < T.length && T[c + 1][0] < T[c][0]) c++; if (T[i][0] <= T[c][0]) break; [T[c], T[i]] = [T[i], T[c]]; i = c; } } return t; };
    const h = e => { const n = N[bout(e)]; return hypot(n.x - bx, n.y - by) / 20; }; let arr = null, best = 1e9;
    for (const [e, l, s0] of deps) { if (e >> 1 === kb) { const s = e & 1 ? E[kb].len - sb : sb; if (s > (s0 ?? 0) + 16) { const c = (s - (s0 ?? 0)) / VIT[E[kb].cls]; if (c < best) { best = c; arr = [e]; } } } const c = l / VIT[E[e >> 1].cls]; if (c < (g.get(e) ?? 1e9)) { g.set(e, c); de.set(e, -1); mets([c + h(e), e]); } }
    while (T.length) {
      const [f0, u] = prends(); if (f0 >= best) break; if (clos.has(u)) continue; clos.add(u); const cu = g.get(u), n = N[bout(u)];
      for (const v of n.out) {
        const r = E[v >> 1]; if (!r.ok) continue; const t = v === (u ^ 1) ? 90 : r.rg >= 0 || E[u >> 1].rg >= 0 || n.deg < 3 ? 0 : (q => q > .6 ? 3.5 : q < -.6 ? 2 : 0)(tour(u, v));
        if (v >> 1 === kb) { const c = cu + t + (v & 1 ? r.len - sb : sb) / VIT[r.cls]; if (c < best) { best = c; const l = [v]; for (let x = u; x !== -1; x = de.get(x)) l.unshift(x); arr = l; } }
        const c = cu + t + r.len / VIT[r.cls]; if (c < (g.get(v) ?? 1e9)) { g.set(v, c); de.set(v, u); mets([c + h(v), v]); }
      }
    }
    return arr;
  }
  // --- Tracé d'une voie, avec des virages arrondis : p.pts [x, y, hauteur], p.cum, p.names, p.vm (vitesse conseillée) ---
  const neuf = pref => ({ pts: [], cum: [], names: [], vm: [], legs: [], virages: [], len: 0, pref, e: -1, o: 0 });
  function pose(p, q, nom, v) { const n = p.pts.length, a = p.pts[n - 1], d = a ? hypot(q[0] - a[0], q[1] - a[1]) : 0; if (a && d < .25) return; p.pts.push([q[0], q[1], q[2]]); p.len += d; p.cum.push(p.len); p.names[n] = nom; p.vm.push(v); }
  function ligne(p, e, s0, s1, o1) { // le long de la rue, en passant doucement de la voie p.o à la voie o1
    const r = E[e >> 1], o0 = p.o, L = s1 - s0, l = min(L * .8, 34), m = s0 + (L - l) / 2, S = [s0, s1], k = x => x <= m ? o0 : x >= m + l ? o1 : o0 + (o1 - o0) * (q => q * q * (3 - 2 * q))((x - m) / l);
    for (const c of r.cum) { const s = e & 1 ? r.len - c : c; if (s > s0 + .4 && s < s1 - .4) S.push(s); } if (abs(o1 - o0) > .05) for (let i = 0; i <= 8; i++) S.push(m + l * i / 8);
    S.sort((a, b) => a - b).forEach((s, i) => { let q = sur(e, s, k(s)); if (i && i < S.length - 1) { const u = sur(e, s - .06, 0), v = sur(e, s + .06, 0), a = atan2(u[4] + v[4], u[3] + v[3]), c = max(.75, cos(ang(atan2(v[4], v[3]) - a))), z = sur(e, s, 0); q = [z[0] + sin(a) * k(s) / c, z[1] - cos(a) * k(s) / c, z[2]]; } pose(p, q, r.name, VIT[r.cls]); }); p.o = o1; p.e = e;
  }
  function courbe(p, f, o) { // raccord entre la voie quittée et celle qu'on prend
    const a = sur(p.e, marge(p.e, 1), p.o), s = marge(f, 0), b = sur(f, s, o), D = hypot(b[0] - a[0], b[1] - a[1]), t = ang(atan2(b[4], b[3]) - atan2(a[4], a[3])), g = abs(t), h = g > 2.7 ? max(5.5, D * .7) : g < .02 ? D / 3 : D * 2 / 3 * Math.tan(g / 4) / sin(g / 2), n = max(2, min(18, ceil((D + g * 2) / 1.5))), r = E[f >> 1];
    for (let i = 1; i < n; i++) { const k = i / n, q = 1 - k, A = q * q * q, B = 3 * q * q * k, C = 3 * q * k * k, F = k * k * k; pose(p, [a[0] * A + (a[0] + a[3] * h) * B + (b[0] - b[3] * h) * C + b[0] * F, a[1] * A + (a[1] + a[4] * h) * B + (b[1] - b[4] * h) * C + b[1] * F, a[2] + (b[2] - a[2]) * k], r.name, min(VIT[r.cls], VIT[E[p.e >> 1].cls])); }
    return t;
  }
  // Ajoute une rue au tracé ; suiv : la rue d'après, pour se placer sur la bonne voie ; s1 : arrêt au bord
  function ajoute(p, e, suiv, s0, s1) {
    const r = E[e >> 1], V = voies(e), t = suiv != null ? tour(e, suiv) : 0, o = V[suiv != null && t > .6 && N[bout(e)].deg > 2 ? V.length - 1 : suiv != null && t < -.6 ? 0 : min(p.pref, V.length - 1)], deb = p.pts.length;
    let d0 = s0 ?? marge(e, 0); if (p.e >= 0 && s0 == null) { // on entre par la voie la plus proche de celle qu'on quitte
      const V0 = voies(p.e), i = V0.length > 1 && V.length > 1 ? (abs(p.o - V0[0]) < .3 ? 0 : 1) : tour(p.e, e) < -.6 ? 0 : tour(p.e, e) > .6 ? V.length - 1 : min(p.pref, V.length - 1), n = N[debut(e)], u = p.e, a = courbe(p, e, V[i]); p.o = V[i];
      // virages à annoncer : aux vrais carrefours ; dans un rond-point, une seule annonce à l'entrée, selon la sortie
      if (r.rg >= 0 && E[u >> 1].rg < 0) p.rp = { d: p.cum[deb] ?? p.len, u }; else if (r.rg < 0 && E[u >> 1].rg >= 0 && p.rp) { const q = tour(p.rp.u, e); if (abs(q) > .6 && abs(q) < 2.8) p.virages.push({ d: p.rp.d, s: q > 0 ? 'l' : 'r', n: r.name }); p.rp = null; } else if (r.rg < 0 && n.deg > 2 && abs(a) > .6) p.virages.push({ d: p.cum[deb] ?? p.len, s: a > 0 ? 'l' : 'r', n: r.name });
    }
    const i0 = p.pts.length, bord = r.w < 5 ? r.w + .85 : r.w - 1.05; let f = s1 ?? marge(e, 1); if (s1 != null) { const m = max(d0 + .5, s1 - 17); if (m > d0 + 1) ligne(p, e, d0, m, o); ligne(p, e, m, s1, bord); } else ligne(p, e, d0, max(d0 + .3, f), o);
    p.legs.push({ e, i0, i1: p.pts.length - 1 }); lisse(p, deb, s1 != null);
  }
  // Vitesse dans les virages, puis freinage anticipé
  function lisse(p, i0, fin) {
    const P = p.pts, n = P.length; for (let i = max(1, i0 - 1); i < n - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], l1 = hypot(b[0] - a[0], b[1] - a[1]), l2 = hypot(c[0] - b[0], c[1] - b[1]), g = abs(ang(atan2(c[1] - b[1], c[0] - b[0]) - atan2(b[1] - a[1], b[0] - a[0]))); if (g > .02) p.vm[i] = min(p.vm[i], max(2.4, sqrt(3.1 * min(7, (l1 + l2) / 2) / g))); }
    if (fin) p.vm[n - 1] = 0; for (let i = n - 2; i >= 0; i--) { const v = sqrt(p.vm[i + 1] ** 2 + 2 * 2.3 * (p.cum[i + 1] - p.cum[i])); if (v < p.vm[i]) p.vm[i] = v; else if (i < i0 - 1) break; }
  }
  function trajet(L, fin, tete) { // L : rues orientées ; tete : début du tracé déjà roulé
    const p = tete || neuf(0), s = (fin & 1023) / 1023 * E[fin >> 10].len, u = L[L.length - 1]; for (let i = tete ? 1 : 0; i < L.length; i++) ajoute(p, L[i], L[i + 1], i || tete ? null : L.s0, i === L.length - 1 ? (u & 1 ? E[u >> 1].len - s : s) : null); p.end = fin; return p;
  }
  // Itinéraire entre deux arrêts, dans le meilleur sens de départ
  function route(a, b) {
    const k = a >> 10, r = E[k], s = (a & 1023) / 1023 * r.len, L = chemin(r.ow ? [[2 * k, r.len - s, s]] : [[2 * k, r.len - s, s], [2 * k + 1, s, r.len - s]], b); if (!L) return null;
    L.s0 = L[0] & 1 ? r.len - s : s; const p = neuf(0), V = voies(L[0]); p.o = V[0]; return trajet(L, b, L.length === 1 ? null : (ajoute(p, L[0], L[1], L.s0, null), p));
  }
  function index(p, d, i = 0) { const C = p.cum, n = C.length; if (i > n - 2 || C[i] > d) { let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m] <= d) lo = m; else hi = m; } return max(0, lo); } while (i < n - 2 && C[i + 1] <= d) i++; return i; }
  const PT = [0, 0, 0]; function pt(p, d, i, o = PT) { i = index(p, max(0, d), i); const a = p.pts[i], b = p.pts[i + 1] || a, k = (d - p.cum[i]) / ((p.cum[i + 1] ?? p.cum[i]) - p.cum[i] || 1); o[0] = a[0] + (b[0] - a[0]) * k; o[1] = a[1] + (b[1] - a[1]) * k; o[2] = a[2] + (b[2] - a[2]) * max(0, min(1, k)); return o; }
  function at(p, d) { d = max(0, min(p.len, d)); const i = index(p, d), a = p.pts[i], b = p.pts[i + 1] || a, q = pt(p, d, i, []); return { x: q[0], y: q[1], z: q[2], a: atan2(b[1] - a[1], b[0] - a[0]), name: p.names[i + 1] ?? p.names[i] }; }

  // --- Conduite : chacun suit sa voie, garde ses distances et cède le passage aux carrefours ---
  const Q1 = [0, 0, 0], Q2 = [0, 0, 0];
  function placer(c, net) { // position et cap, pris sur les deux essieux
    const p = c.path; c.i0 = index(p, max(0, c.d - c.E / 2), c.i0 ?? 0); pt(p, c.d - c.E / 2, c.i0, Q1); pt(p, c.d + c.E / 2, c.i0, Q2);
    c.x = (Q1[0] + Q2[0]) / 2; c.y = (Q1[1] + Q2[1]) / 2; c.z = (Q1[2] + Q2[2]) / 2; const a = atan2(Q2[1] - Q1[1], Q2[0] - Q1[0]), d = ang(a - c.a); c.br = net ? 0 : c.br + (d - c.br) * .3; c.a = a; c.pente = atan2(Q2[2] - Q1[2], c.E); const n = p.names[c.i0 + 1]; if (n) c.street = n;
  }
  // Suite au hasard pour les voitures sans course : on ne finit jamais dans une impasse
  function suite(e, c) {
    const n = N[bout(e)]; let b = null, bs = -1; for (const f of n.out) { const r = E[f >> 1]; if (f === (e ^ 1) || !r.ok || r.len < 3 || N[bout(f)].deg < 2) continue; const t = abs(tour(e, f)), m = N[bout(f)], s = (.25 + alea()) * [.35, .6, 1, 1.4, 1.7, 1.8][r.cls] * (1.15 - t / 3.4) * (hypot(m.x, m.y * 1.3) > 2300 && hypot(m.x, m.y * 1.3) > hypot(n.x, n.y * 1.3) ? .1 : 1) * (Sim.evite === f >> 1 ? .02 : 1); if (s > bs) { bs = s; b = f; } }
    return b;
  }
  function prolonge(c) { // garde toujours plus de 150 m de tracé devant la voiture
    const p = c.path; let g = 0; while (p.len - c.d < 150 && g++ < 12) { const e = p.suiv ?? suite(p.e, c); if (e == null) return false; const f = suite(e, c); p.suiv = f; ajoute(p, e, f, null, null); if (f == null) { p.mort = true; return p.len - c.d > 20; } }
    if (c.i0 > 260) { const k = c.i0 - 20, d = p.cum[k]; p.pts.splice(0, k); p.names.splice(0, k); p.vm.splice(0, k); p.cum = p.cum.slice(k).map(x => x - d); p.len -= d; c.d -= d; c.i0 -= k; p.legs = p.legs.filter(l => (l.i0 -= k, l.i1 -= k) > 0); p.virages = []; }
    return true;
  }
  function errer(c, n) { // part d'un arrêt (ou reprend sa route) sans destination
    const k = n >> 10, r = E[k], s = (n & 1023) / 1023 * r.len, e = r.ow || alea() < .5 ? 2 * k : 2 * k + 1, p = neuf(c.id % 5 === 0 ? 1 : 0), V = voies(e); p.o = V[min(p.pref, V.length - 1)]; p.suiv = suite(e, c); ajoute(p, e, p.suiv, e & 1 ? r.len - s : s, null);
    c.path = p; c.d = 0; c.i0 = 0; c.libre = true; c.v = VIT[r.cls] * .6; c.br = 0; c.gap = 1e3; c.a ??= 0; const ok = prolonge(c); placer(c, true); return ok;
  }
  // Repart de la position exacte : garde la fin de la voie en cours, puis colle le nouvel itinéraire
  function repart(t, fin) {
    const p = t.path, i = index(p, t.d, 0); let j = p.legs.findIndex(l => p.cum[l.i1] > t.d + (t.v < 1 ? 1 : 4)); if (j < 0) return null; const l = p.legs[j], e = l.e, r = E[e >> 1], q = neuf(0); q.pts = p.pts.slice(i, l.i1 + 1); const c0 = p.cum[i]; q.cum = p.cum.slice(i, l.i1 + 1).map(x => x - c0); q.names = p.names.slice(i, l.i1 + 1); q.vm = q.pts.map(() => VIT[r.cls]); q.len = q.cum[q.cum.length - 1]; q.legs = [{ e, i0: max(0, l.i0 - i), i1: q.pts.length - 1 }]; q.e = e;
    const z = q.pts[q.pts.length - 1], s = marge(e, 1), b = sur(e, s, 0); q.o = (z[0] - b[0]) * b[4] - (z[1] - b[1]) * b[3]; if (hypot(z[0] - b[0], z[1] - b[1]) > 9 + r.w) return null;
    const L = chemin([[e, .1, r.len]], fin); if (!L) return null; lisse(q, 1); return { p: trajet(L, fin, q), d: t.d - c0 };
  }
  // Envoie un taxi vers un arrêt depuis sa position exacte
  function send(t, fin) {
    let r = t.path && t.libre !== null && t.path.legs.length && !t.range ? repart(t, fin) : null;
    if (!r) { // voiture garée : elle quitte le bord de la rue dans le sens où elle est tournée
      const n = near(t.x, t.y), k = n >> 10, R = E[k], s = (n & 1023) / 1023 * R.len, sens = e => cos(ang(atan2(sur(e, e & 1 ? R.len - s : s, 0)[4], sur(e, e & 1 ? R.len - s : s, 0)[3]) - t.a)), D = R.ow || sens(2 * k) > 0 ? [2 * k] : [2 * k + 1], S = D[0] & 1 ? R.len - s : s; let L = chemin([[D[0], R.len - S, S]], fin); if (!L) return null;
      const b = sur(D[0], S, 0), p = neuf(0); p.o = (t.x - b[0]) * b[4] - (t.y - b[1]) * b[3]; if (abs(p.o) > R.w + 4) p.o = voies(D[0])[0]; L.s0 = S; const V = voies(D[0]);
      if (L.length === 1) r = { p: trajet(L, fin, null), d: 0 }; else { ajoute(p, L[0], L[1], S, null); r = { p: trajet(L, fin, p), d: 0 }; } t.v = 0;
    }
    t.path = r.p; t.d = r.d; t.i0 = 0; t.job = true; t.libre = false; t.range = false; t.gap = 1e3; t.path.end = fin; return t.path;
  }
  const free = t => { t.job = false; t.range = false; const n = near(t.x, t.y); errer(t, n); t.v = 0; };

  // --- Circulation autour de la caméra ---
  const A = [], bulle = { x: 0, y: 0, r: 0, n: 0, t: 0, plein: false };
  const TRAFIC = ['corolla', 'compact', 'p406', 'rav4', 'corolla', 'm190', 'i10', 'hilux', 'p504', 'corolla', 'duster', 'hiace', 'e36', 'compact', 'prado', 'p406', 'lc300'], LONG = { hilux: 5.3, hiace: 5.9, lc300: 5.2, p504: 4.8, e36: 4.7 }, TEINTE = ['blanc', 'argent', 'gris', 'blanc', 'noir', 'beige', 'argent', 'bleu', 'blanc', 'vert', 'gris', 'rouge'];
  function seme(vue) {
    const c = { id: 100 + (seme.n = (seme.n || 0) + 1), amb: true, L: 4.4, E: 2.6, a: 0, vf: .84 + alea() * .26, car: TRAFIC[seme.n % TRAFIC.length], col: TEINTE[(seme.n * 7) % TEINTE.length], op: 0 }; c.L = LONG[c.car] || 4.4; if (c.L > 5) c.E = 3;
    for (let g = 0; g < 60; g++) {
      const x = alea() * total; let lo = 0, hi = poids.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (poids[m] < x) lo = m + 1; else hi = m; } const r = E[lo]; if (!r.ok || r.h || r.len < 26 || r.rg >= 0) continue;
      const s = 10 + alea() * (r.len - 20), q = sur(2 * lo, s, 0), d = hypot(q[0] - bulle.x, q[1] - bulle.y); if (d > bulle.r || d < (vue ? 30 : bulle.r * .72)) continue;
      if (!errer(c, lo * 1024 + Math.round(s / r.len * 1023))) continue; if (tous.some(o => hypot(o.x - c.x, o.y - c.y) < 13)) continue; return c;
    }
    return null;
  }
  let tous = [];
  function trafic(x, y, r, n) { const loin = hypot(x - bulle.x, y - bulle.y) > bulle.r * .9 + 60 || r > bulle.r * 1.5; if (loin || bulle.r !== r) { let l = 0; for (const e of E) if (e.ok && !e.h && hypot(e.pts[0][0] - x, e.pts[0][1] - y) < r) l += min(e.len, r) * [.1, .3, .8, 1, 1.3, 1.4][e.cls]; bulle.max = l / 46; } if (loin) bulle.plein = false; bulle.x = x; bulle.y = y; bulle.r = r; bulle.n = n; }
  function gere() {
    const nb = min(bulle.n, bulle.max || 0);
    for (let i = A.length - 1; i >= 0; i--) { const c = A[i]; if (c.fin || hypot(c.x - bulle.x, c.y - bulle.y) > bulle.r * 1.25 || A.length > nb + 8) A.splice(i, 1); }
    for (let k = 0; A.length < nb && k < (bulle.plein ? 3 : 400); k++) { const c = seme(!bulle.plein); if (!c) { if (bulle.plein) break; continue; } A.push(c); tous.push(c); } if (A.length >= nb * .9) bulle.plein = true;
  }
  // --- Anticipation : points à venir de chaque voiture, rangés dans une grille ---
  const G = new Map(), choix = new Map(), cle = (x, y) => (Math.floor(x / 6) + 600) * 2048 + Math.floor(y / 6) + 600; let horloge = 0, tp = 0, tg = 0;
  const mets = (x, y, o) => { const k = cle(x, y), l = G.get(k); l ? l.push(o) : G.set(k, [o]); };
  // b me suit dans ma voie : je n'ai pas à l'attendre
  const derriere = (c, b) => { const x = b.x - c.x, y = b.y - c.y; return x * cos(c.a) + y * sin(c.a) < -1 && abs(y * cos(c.a) - x * sin(c.a)) < 2.2; };
  function pense() {
    G.clear(); for (const [k, v] of choix) if (horloge - v.t > .8) choix.delete(k); const S = tous.filter(c => c.path);
    for (const c of S) {
      const s = c.S ||= [], p = c.path, n = c.range ? 0 : min(26, 3 + ceil((5 + c.v * 2.5 + c.v * c.v / 9) / PAS)); let i = c.i0 || 0; s.length = 0; c.tourne = false;
      for (let j = 0; j < n; j++) { const d = c.d + c.L / 2 + j * PAS; if (d > p.len + 1) break; i = index(p, d, i); pt(p, d, i); s.push([PT[0], PT[1], PT[2]]); }
      if (s.length > 5) { const a = s[0], b = s[1], y = s[s.length - 2], z = s[s.length - 1]; c.tourne = abs(ang(atan2(z[1] - y[1], z[0] - y[0]) - atan2(b[1] - a[1], b[0] - a[0]))) > .6; }
      const l = p.legs.length ? E[(p.legs.find(l => l.i1 >= (c.i0 || 0)) || p.legs[p.legs.length - 1]).e >> 1] : null; c.cls = l ? l.cls : 0; c.rond = !!l && l.rg >= 0; c.rang = (c.job ? 25 : 0) + (l ? l.cls * 6 + (l.rg >= 0 ? 60 : 0) : 0) - (c.tourne ? 22 : 0) + min(60, max(0, (c.arr || 0) - 4) * 12);
      for (const k of [-.33, 0, .33]) { const x = c.x + cos(c.a) * c.L * k, y = c.y + sin(c.a) * c.L * k; mets(x, y, { c, j: -1, x, y, z: c.z }); } s.forEach((q, j) => mets(q[0], q[1], { c, j, x: q[0], y: q[1], z: q[2] }));
    }
    for (const c of S) {
      c.gap = 1e3; c.vl = 0; if (c.range) continue; const s = c.S, vus = new Set(), perce = c.pf > horloge;
      for (let j = 0; j < s.length; j++) {
        const [x, y, z] = s[j], nx = s[j + 1] || s[j], px = s[j - 1] || s[j], ca = atan2(nx[1] - px[1], nx[0] - px[0]);
        for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) { const l = G.get(cle(x + u * 6, y + w * 6)); if (l) for (const o of l) {
          const b = o.c; if (b === c || abs(o.z - z) > 2.5) continue; const D = (o.x - x) ** 2 + (o.y - y) ** 2; if (D > 4) continue;
          if (o.j < 0) { if (D > 3.5 || perce && b.v < 1.2 && cos(b.a - ca) < .966) continue; const g = max(0, j * PAS - .9 - 1), v = max(0, b.v * cos(b.a - ca)); if (g - v * .5 < c.gap - c.vl * .5) { c.gap = g; c.vl = v; } continue; } // une voiture est là
          if (vus.has(b) || b.range) continue; vus.add(b);
          const q = b.S, m = q[min(o.j + 1, q.length - 1)], r = q[max(0, o.j - 1)], al = cos(atan2(m[1] - r[1], m[0] - r[0]) - ca), ta = j * PAS / max(2.5, c.v), tb = o.j * PAS / max(2.5, b.v); if (perce || al > .75 && derriere(c, b)) continue;
          const k = c.id < b.id ? c.id * 1e5 + b.id : b.id * 1e5 + c.id; let v = choix.get(k);
          if (!v || horloge - v.t > .3) { // qui passe d'abord : priorité à droite entre rues de même importance (au Niger), les grands axes et l'anneau des ronds-points restent prioritaires, puis celui qui arrive le premier ; celui qui ne peut plus s'arrêter passe
            const pr = (e, t, g) => e.rang - t * 9 + (g < e.v * e.v / 9 + 1.5 ? 90 : 0), dz = ang(b.a - c.a), dr = c.rond || b.rond || abs(c.cls - b.cls) > 1 ? 0 : dz > .7 && dz < 2.45 ? 35 : dz < -.7 && dz > -2.45 ? -35 : 0, a = pr(c, ta, j * PAS) - dr, d = pr(b, tb, o.j * PAS) + dr; v = { p: abs(a - d) < .5 ? (c.id < b.id ? c.id : b.id) : a > d ? c.id : b.id, t: horloge }; choix.set(k, v);
          } v.t = horloge; if (v.p === c.id) continue;
          if (al > .75) { const g = max(0, (j - o.j) * PAS - b.L - 1.6); if (o.j <= j && g - b.v * .5 < c.gap - c.vl * .5) { c.gap = g; c.vl = b.v; } else if (o.j > j && j * PAS - 3 < c.gap) { c.gap = max(0, j * PAS - 3); c.vl = 0; } } // il s'insère devant moi
          else { if (tb + (b.L + 5) / max(2.5, b.v) < ta - .5) continue; const g = max(0, j * PAS - 3.4); if (g < c.gap) { c.gap = g; c.vl = 0; } } // il coupe ma route : j'attends avant
        } }
        if (c.gap < j * PAS) break;
      }
    }
  }
  function roule(c, dt) {
    const p = c.path; if (!p || c.range) return; const i = index(p, c.d, c.i0 || 0), k = (c.d - p.cum[i]) / ((p.cum[i + 1] ?? p.cum[i]) - p.cum[i] || 1), v0 = max(.5, (p.vm[i] + ((p.vm[i + 1] ?? p.vm[i]) - p.vm[i]) * k) * (c.vf || 1)); let a = c.v > v0 ? max(-5, (v0 - c.v) * 3) : 2.8 * (1 - (c.v / v0) ** 4);
    if (c.stop) a = -4; if (c.gap < 900) { const s = 1.6 + max(0, c.v * .85 + c.v * (c.v - c.vl) / 6); a = min(a, 2.8 * (1 - (c.v / v0) ** 4 - (s / max(.3, c.gap)) ** 2)); if (c.gap < .4 && c.v < .6) { a = 0; c.v = 0; } c.gap -= (c.v - c.vl) * dt; }
    a = max(-9, a); c.frein = a < -1.1 || c.v < .3; c.v = max(0, c.v + a * dt); c.d += c.v * dt; c.arr = c.v < .4 && !c.stop ? (c.arr || 0) + dt : 0;
    if (c.arr > (c.job ? 4 : 6 + c.id % 4) && horloge > (c.pf || 0) + 4) c.pf = horloge + 5; // coincé : il se faufile entre les voitures arrêtées, l'embouteillage se défait
    if (c.op < 1) c.op = min(1, c.op + dt * 1.6);
    if (c.amb && c.arr > 14) { c.fin = true; } if (c.libre) { if (!prolonge(c) || p.mort && p.len - c.d < 3) { if (c.amb) c.fin = true; else errer(c, near(c.x, c.y)); } }
    else if (c.d >= p.len - .25) { c.d = p.len; c.v = 0; placer(c); c.path = null; c.node = p.end; c.range = true; c.dernier = p; if (!c.job) free(c); return; }
    placer(c);
  }
  // Fait avancer toute la ville ; actif(t) dit si un taxi de l'appli roule
  function tick(dt, actif) {
    const n = max(1, ceil(dt / .05)), h = dt / n; for (let k = 0; k < n; k++) {
      horloge += h; tous = [...T.filter(t => actif(t) || t.range && t.job), ...A];
      if ((tg += h) > .35) { tg = 0; if (bulle.n || A.length) gere(); } if ((tp += h) > .1) { tp = 0; pense(); }
      for (const c of tous) if (c.path) roule(c, h);
    }
  }
  // Place une voiture plus loin sur son trajet, et fait de la place autour
  function saute(t, d) { if (!t.path) return; t.d = max(0, min(t.path.len, d)); t.i0 = 0; placer(t, true); const i = index(t.path, t.d); t.v = min(t.v || 8, t.path.vm[i]); for (let k = A.length - 1; k >= 0; k--) if (hypot(A[k].x - t.x, A[k].y - t.y) < 24) A.splice(k, 1); choix.clear(); bulle.plein = false; }
  return { LANDMARKS, PLACES, place, T, A, note, init, near, rue, route, at, tick, send, free, node, trafic, saute, sur, voies, get roads() { return E; }, get noeuds() { return N; }, get tous() { return tous; }, evite: -1 };
})();
