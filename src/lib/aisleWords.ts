import type { Aisle } from "@/lib/aisles";

/**
 * Dictionnaire des articles de supermarché, rangés par rayon.
 * Écrire au singulier, avec les accents ; les pluriels, majuscules et accents manquants sont gérés tout seuls.
 * Un mot seul sert aussi à repérer les fautes de frappe (carrote → carotte).
 * Une expression de plusieurs mots (« lait de coco ») est prioritaire sur les mots qu'elle contient.
 * Pour apprendre un nouvel article : l'ajouter dans le bon rayon, séparé par une virgule.
 */
const DATA: Record<Aisle, string> = {
  produce: `
    pomme, poire, banane, orange, clémentine, mandarine, citron, citron vert, lime, pamplemousse, pomelo, kiwi, ananas, mangue, papaye, fruit de la passion, litchi, grenade,
    pastèque, melon, raisin, fraise, framboise, myrtille, mûre, cassis, groseille, cerise, abricot, pêche, nectarine, brugnon, prune, mirabelle, figue, datte fraîche, coing, kaki, physalis,
    avocat, noix de coco fraîche, rhubarbe, nashi, clémentine, kumquat, goyave, fruit du dragon, banane plantain,
    tomate, tomate cerise, tomate grappe, concombre, courgette, aubergine, poivron, piment, piment vert, carotte, oignon, oignon rouge, oignon blanc, oignon vert, échalote, ail, poireau, céleri, céleri rave, céleri branche,
    pomme de terre, patate douce, patate, manioc, igname, topinambour, navet, radis, radis noir, betterave, panais, rutabaga, salsifis, fenouil, artichaut, asperge, endive, chou, chou-fleur, chou rouge, chou vert, chou kale, chou de bruxelles, chou chinois, pak choi, brocoli, romanesco,
    épinard, blette, salade, laitue, batavia, kale, roquette, mâche, frisée, scarole, chicorée, cresson, mesclun, jeune pousse, iceberg, romaine,
    haricot vert, haricot beurre, petit pois frais, pois gourmand, pois mange-tout, fève fraîche, edamame, maïs frais, courge, courge butternut, butternut, potiron, citrouille, potimarron, pâtisson, spaghetti de courge, gombo, okra,
    champignon, champignon de paris, cèpe, girolle, shiitaké, pleurote, portobello, truffe,
    persil, coriandre, menthe, basilic, ciboulette, aneth, thym, romarin, sauge, estragon, laurier, origan frais, cerfeuil, verveine, citronnelle, herbes fraîches, gingembre, curcuma frais, raifort, wasabi frais, piment de cayenne frais,
    germe de soja, pousse de bambou, oignon nouveau, ail des ours, cornichon frais, olive fraîche, noix fraîche, amande fraîche, châtaigne, marron, topinambour, tétragone, patate violette, jicama, plantain
  `,
  meat: `
    boeuf, bœuf, veau, agneau, mouton, porc, poulet, dinde, canard, oie, lapin, cheval, pintade, caille, pigeon, gibier, cerf, sanglier,
    steak, steak haché, viande hachée, boeuf haché, haché, bavette, entrecôte, faux-filet, rumsteck, onglet, paleron, macreuse, basse côte, côte de boeuf, côte de veau, rôti de boeuf, rôti de veau, rôti de porc, filet mignon, tournedos, jarret, osso buco, pot-au-feu, bourguignon, collier, gîte, poitrine, travers, travers de porc, échine, palette, plat de côtes, queue de boeuf, langue de boeuf, foie de veau, foie de volaille, rognon, cervelle, tripes, joue de boeuf, flanken, entrecote,
    gigot, souris d'agneau, épaule d'agneau, côtelette, côtelette d'agneau, carré d'agneau, selle d'agneau, collier d'agneau, brochette, kebab, kefta, merguez, saucisse, saucisse de toulouse, chipolata, hot-dog, cordon bleu, escalope, escalope de poulet, escalope de dinde, schnitzel, blanc de poulet, filet de poulet, cuisse de poulet, pilon, pilon de poulet, aile de poulet, poulet entier, poulet fermier, poulet rôti, haut de cuisse, manchon, carcasse de poulet, magret, magret de canard, cuisse de canard, confit de canard, foie gras, dinde hachée, aiguillette, emincé, émincé de poulet, nugget, nuggets,
    jambon, jambon blanc, jambon cru, jambon de dinde, saucisson, saucisson sec, salami, pepperoni, chorizo, mortadelle, bresaola, coppa, pancetta, lardon, bacon, poitrine fumée, pâté de campagne, pâté de foie, pâté en croûte, pâté de canard, pâté de volaille, rillettes, boudin, andouille, andouillette, pastrami, corned-beef, viande séchée, viande des grisons, jerky, cervelas, knack, merguez,
    poisson, filet de poisson, saumon, saumon fumé, pavé de saumon, thon, thon frais, cabillaud, morue, dorade, bar, loup, merlan, colin, lieu, sole, truite, sardine, maquereau, hareng, anchois frais, rouget, espadon, flétan, haddock, saint-pierre, lotte, raie, tilapia, carpe, brochet, sandre, perche, turbot, daurade, églefin, poisson blanc, poisson pané, gefilte, poisson fumé, hareng fumé, truite fumée, bonite, mulet, denis, loup de mer, poisson-chat, pangasius, panga,
    crevette, gambas, langoustine, homard, crabe, tourteau, moule, huître, coquille saint-jacques, saint-jacques, noix de saint-jacques, calamar, encornet, poulpe, seiche, bulot, bigorneau, palourde, praire, coque, oursin, écrevisse, surimi, fruits de mer, crevette décortiquée, queue de crevette, anguille
  `,
  fresh: `
    pizza, labané, labane,
    lait, lait entier, lait demi-écrémé, lait écrémé, lait frais, lait fermenté, lait ribot, lben, kéfir, crème, crème fraîche, crème liquide, crème épaisse, crème entière, crème fleurette, chantilly, crème fouettée, beurre, beurre doux, beurre demi-sel, beurre salé, margarine, ghee,
    fromage, fromage râpé, fromage blanc, fromage frais, fromage de chèvre, fromage à raclette, fromage à tartiner, fromage en tranche, fromage fondu, emmental, gruyère, comté, parmesan, grana padano, pecorino, mozzarella, burrata, feta, halloumi, chèvre, bûche de chèvre, camembert, brie, coulommiers, roquefort, bleu, gorgonzola, raclette, cheddar, mascarpone, ricotta, cottage, cottage cheese, faisselle, petit-suisse, labneh, philadelphia, kiri, vache qui rit, babybel, boursin, gouda, edam, mimolette, reblochon, munster, cantal, saint-nectaire, tomme, morbier, maroilles, port-salut, saint-agur, fourme d'ambert, ossau-iraty, manchego, provolone, scamorza, stracciatella, queso, jben, akkawi, tsfat, tzfat, gvina, gvina levana, gvina tzehuba, bulgarit, rassembleur,
    oeuf, œuf, oeuf bio, oeuf de poule, blanc d'oeuf, jaune d'oeuf, oeuf dur, oeufs frais,
    yaourt, yogourt, yaourt nature, yaourt grec, yaourt à boire, skyr, yaourt végétal, dessert lacté, flan, crème dessert, riz au lait, mousse au chocolat, panna cotta, danette, liégeois, perle de lait, fromage blanc nature, petit pot, gervais, activia,
    tofu, tempeh, seitan, houmous, hummus, tzatziki, guacamole, taboulé, salade de carotte, carottes râpées, céleri rémoulade, salade piémontaise, salade composée, coleslaw, taramasalata, caviar d'aubergine, baba ganoush, tapenade, caviar d'aubergines, olives marinées, salade de poulpe, carpaccio,
    pâte fraîche, ravioli, tortellini, gnocchi, lasagne fraîche, raviolis, tagliatelle fraîche, nouilles fraîches, pâte à pizza fraîche, pâte à tarte fraîche, pâte à crêpes, pâte à gaufres, levure fraîche, levure de boulanger fraîche,
    soupe fraîche, plat cuisiné, plat préparé, quiche, pizza fraîche, tarte fraîche, sandwich, wrap frais, salade en barquette, jus frais, jus pressé, jus d'orange frais, smoothie, 
    glace, sorbet, crème glacée, glaçon, bâtonnet glacé, cornet, bûche glacée, pizza surgelée, frite surgelée, légume surgelé, épinard surgelé, petit pois surgelé, haricot vert surgelé, poêlée surgelée, fruit surgelé, framboise surgelée, poisson surgelé, steak surgelé, nugget surgelé, galette, pâte feuilletée surgelée, falafel, boulette de falafel, saucisse végétale, steak végétal, protéine végétale, algue fraîche, kimchi, choucroute, sauerkraut, cornichon frais
  `,
  grocery: `
    gaufre, frites, bamba, bissli, pois,
    pâtes, spaghetti, spaghettis, penne, tagliatelle, fusilli, macaroni, coquillette, farfalle, rigatoni, linguine, fettuccine, lasagne, cannelloni, vermicelle, nouille, nouilles, nouilles de riz, nouilles chinoises, soba, udon, ramen, pâtes complètes, orzo, ptitim, tortellini secs, cheveux d'ange, capellini, conchiglie, gnocchi secs, pâtes de riz,
    riz, riz basmati, riz thaï, riz complet, riz rond, riz long, riz arborio, riz à risotto, riz sauvage, riz jasmin, riz au jasmin, semoule, semoule fine, semoule moyenne, couscous, couscous perlé, boulgour, quinoa, millet, orge, épeautre, sarrasin, polenta, flocon d'avoine, flocon, tapioca, fonio, kasha, freekeh, blé, blé concassé,
    lentille, lentille verte, lentille corail, lentille blonde, pois chiche, haricot rouge, haricot blanc, haricot noir, haricot sec, flageolet, fève, pois cassé, soja, lingot, haricot de lima, haricot azuki, haricot mungo, cocos de paimpol,
    farine, farine de blé, farine complète, farine de maïs, farine de riz, farine de sarrasin, farine de pois chiche, farine de coco, farine de sarrasin, farine t45, farine t55, farine t65, farine t80, farine à gâteaux, maïzena, fécule, fécule de pomme de terre, fécule de maïs, amidon, levure, levure chimique, levure de boulanger, levure boulangère, bicarbonate, bicarbonate de soude, gélatine, agar-agar, pectine, colorant alimentaire, arôme, extrait de vanille, vanille, gousse de vanille, sucre vanillé, vanilline, arôme d'amande, eau de fleur d'oranger, eau de rose, fleur d'oranger,
    sucre, sucre en poudre, sucre glace, sucre roux, cassonade, sucre de canne, sucre de coco, sucre complet, vergeoise, sucre en morceaux, sirop d'érable, sirop d'agave, sirop de glucose, édulcorant, stévia, miel, mélasse, sirop de datte, silan, 
    sel, sel fin, gros sel, fleur de sel, sel de guérande, sel de table, poivre, poivre noir, poivre blanc, poivre en grains, baies roses, cumin, curcuma, paprika, paprika fumé, cannelle, muscade, noix de muscade, gingembre moulu, piment moulu, piment d'espelette, piment de cayenne, piment en poudre, curry, ras el hanout, za'atar, zaatar, sumac, cardamome, clou de girofle, girofle, safran, baharat, hawaij, hawaïj, anis, anis étoilé, badiane, fenouil graine, coriandre moulue, graine de coriandre, graine de cumin, carvi, fenugrec, moutarde en grains, origan, origan séché, thym séché, laurier séché, herbes de provence, persil séché, ail en poudre, oignon en poudre, ail granulé, oignon déshydraté, garam masala, épices, mélange d'épices, quatre épices, cinq épices, tandoori, colombo, berbère, ras-el-hanout, chermoula, tabil, mélange pour couscous, bouquet garni, aneth séché, basilic séché, menthe séchée, estragon séché, sarriette, zeste séché, poudre de curry, noix de coco râpée, noix de coco séchée, 
    huile, huile d'olive, huile de tournesol, huile de colza, huile de sésame, huile de coco, huile végétale, huile d'arachide, huile de pépins de raisin, huile de noix, spray d'huile, vinaigre, vinaigre balsamique, vinaigre de cidre, vinaigre de vin, vinaigre de riz, vinaigre blanc, vinaigre d'alcool, crème de balsamique, 
    ketchup, mayonnaise, moutarde, moutarde à l'ancienne, sauce soja, tamari, sauce teriyaki, sriracha, harissa, tabasco, worcestershire, sauce worcestershire, sauce tomate, coulis de tomate, concentré de tomate, passata, tomate concassée, tomate pelée, tomate en boîte, pulpe de tomate, pesto, sauce barbecue, sauce bolognaise, sauce carbonara, sauce curry, sauce blanche, béchamel, sauce pizza, sauce aigre-douce, sauce piquante, sauce de poisson, sauce huître, hoisin, vinaigrette, sauce salade, sauce césar, tahini, tehina, tahin, pâte de sésame, pâte de curry, pâte de piment, pâte de tomate, pâte d'olive, tapenade en pot, sauce chili, sauce sweet chili, amba, schug, zhoug, chraime, 
    conserve, boîte de thon, thon en boîte, thon à l'huile, thon au naturel, sardine en boîte, maquereau en boîte, anchois en boîte, anchois, saumon en boîte, maïs, maïs en boîte, petit pois, petits pois en boîte, haricot vert en boîte, champignon en boîte, artichaut, coeur d'artichaut, olive, olive verte, olive noire, cornichon, câpre, poivron grillé, poivron en bocal, piment en bocal, palmier, coeur de palmier, concombre mariné, achard, pickles, citron confit, citron au sel, betterave cuite, lentilles cuites, pois chiches cuits, haricots cuits, salade en conserve, ravioli en boîte, cassoulet, choucroute en boîte, légumes en conserve, ananas en boîte, pêche au sirop, fruit au sirop, cocktail de fruits, compote, compote de pomme, purée de fruits, purée de pomme de terre, purée en flocons, soupe, soupe en brique, velouté, bouillon, bouillon cube, bouillon de volaille, bouillon de légumes, fond de veau, fond de volaille, fumet de poisson, cube de bouillon, maggi, knorr, soupe instantanée, lait concentré, lait concentré sucré, lait en poudre, lait de coco, crème de coco, lait d'amande, lait de soja, lait d'avoine, lait de riz, boisson végétale, crème de marron, purée d'amande, purée de noisette, 
    céréale, céréales, corn flakes, cornflakes, muesli, granola, porridge, flocons de maïs, riz soufflé, chocapic, special k, cheerios, weetabix, barre de céréales, barre protéinée, biscotte, pain grillé, pain suédois, cracker, galette de riz, galette de maïs, tortilla chips, nachos, galette de sarrasin, wrap sec, pain azyme, matza, matsa, matzah, matzo, farine de matza, chapelure, panure, croûton, pain de mie sec, 
    biscuit, biscuit sec, petit-beurre, boudoir, speculoos, spéculoos, oreo, madeleine, gâteau sec, gaufrette, sablé, palet breton, cookie, barquette, brioche tranchée, quatre-quarts, gâteau industriel, pain d'épices, crêpe, crêpe sucrée, pâte à tartiner, nutella, confiture, gelée, marmelade, miel liquide, caramel, dulce de leche, chocolat, chocolat noir, chocolat au lait, chocolat blanc, chocolat pâtissier, chocolat en poudre, cacao, cacao en poudre, pépites de chocolat, tablette de chocolat, chocolat à cuire, napolitain, bonbon, bonbons, réglisse, caramel mou, guimauve, chamallow, marshmallow, chewing-gum, sucette, carambar, haribo, dragée, praline, nougat, halva, halwa, loukoum, baklava sec, sirop, grenadine, 
    chips, chips nature, cacahuète, cacahuètes, pistache, pistaches, noix, noix de cajou, cajou, noix de pécan, noix du brésil, noix de macadamia, noisette, amande, amande effilée, amande en poudre, poudre d'amande, amande entière, amande mondée, pignon, pignon de pin, graine de tournesol, graine de courge, graine de sésame, sésame, graine de chia, chia, graine de lin, lin, graine de pavot, pavot, graine de chanvre, mélange de graines, fruits secs, raisin sec, raisins secs, pruneau, datte, datte medjool, figue sèche, abricot sec, canneberge, cranberries, fruits rouges séchés, goji, mangue séchée, ananas séché, banane séchée, noix de coco, cacahuète grillée, mélange apéritif, bretzel, pop-corn, maïs à pop-corn, popcorn, mélange de noix, apéritif, biscuit apéritif, olive de table, tapas, 
    café, café moulu, café en grains, café soluble, nescafé, capsule de café, capsule, dosette, thé, thé vert, thé noir, thé à la menthe, infusion, tisane, verveine séchée, camomille, rooibos, chicorée soluble, cacao soluble, ovomaltine, banania, poudre de cacao, thé glacé, menthe séchée, 
    eau, eau minérale, eau gazeuse, eau plate, eau pétillante, evian, volvic, perrier, badoit, san pellegrino, jus, jus d'orange, jus de pomme, jus de raisin, jus d'ananas, jus de tomate, jus de légumes, jus multifruits, jus de pamplemousse, jus de citron, jus de citron vert, nectar, boisson, boisson énergisante, red bull, soda, coca, coca-cola, pepsi, fanta, sprite, limonade, schweppes, orangina, ice tea, lipton, tonic, ginger ale, sirop de menthe, sirop de grenadine, citronnade, 
    bière, vin, vin rouge, vin blanc, rosé, vin rosé, vin cuit, vin de cuisine, champagne, mousseux, prosecco, cidre, porto, cognac, armagnac, whisky, vodka, rhum, gin, tequila, arak, anisette, pastis, liqueur, amaretto, kirsch, grand marnier, cointreau, baileys, apéritif, sangria, mirin, saké, sherry, xérès, vin de messe, jus de raisin casher,
    nourriture pour bébé, petit pot pour bébé, lait infantile, lait bébé, céréales bébé, biscuit bébé, compote bébé
  `,
  home: `
    serviette, aluminium, assiette, couvert,
    papier toilette, papier wc, papier hygiénique, essuie-tout, sopalin, papier absorbant, mouchoir, mouchoirs, boîte de mouchoirs, serviette en papier, serviette papier, nappe en papier, nappe jetable, sac poubelle, sac poubelles, sac plastique, sac de congélation, sac de conservation, sac à sandwich, sac zip, film alimentaire, film plastique, film étirable, papier aluminium, papier alu, papier cuisson, papier sulfurisé, feuille de cuisson, papier de soie, papier cadeau, barquette aluminium, plat jetable, moule jetable, moule en aluminium, boîte de conservation, tupperware, gobelet, gobelet jetable, verre jetable, assiette jetable, assiette en carton, couvert jetable, fourchette jetable, cuillère jetable, pique, pique à brochette, pique à cocktail, pique apéritif, paille, pailles, touillette, cure-dent, cure-dents, bougie, bougie chauffe-plat, bougie parfumée, bougie de shabbat, bougie de shabbat, bougie de hanouka, bougie anniversaire, veilleuse, allumette, briquet, piles, pile, ampoule, multiprise, rallonge, adaptateur, scotch, ruban adhésif, colle, ciseaux, stylo, crayon, cahier, bloc-notes, post-it, enveloppe, timbre, 
    éponge, éponge grattante, éponge magique, éponge végétale, lavette, microfibre, chiffon, serpillière, torchon, balai, balayette, pelle, balai-brosse, brosse, brosse wc, brosse à vaisselle, raclette, seau, gants de ménage, gant, gants jetables, gant de toilette, lingette, lingettes, lingette désinfectante, lingette nettoyante, 
    lessive, lessive liquide, lessive en poudre, lessive en capsule, capsule de lessive, adoucissant, détachant, javel, eau de javel, liquide vaisselle, produit vaisselle, tablette lave-vaisselle, pastille lave-vaisselle, capsule lave-vaisselle, liquide de rinçage, sel régénérant, sel lave-vaisselle, produit lave-vaisselle, nettoyant, nettoyant sol, nettoyant vitres, nettoyant multi-usage, nettoyant wc, nettoyant salle de bain, nettoyant four, nettoyant inox, nettoyant cuisine, dégraissant, produit ménager, produit d'entretien, spray nettoyant, produit vitres, produit sol, produit wc, gel wc, bloc wc, désinfectant, désodorisant, désodorisant d'intérieur, parfum d'intérieur, anti-calcaire, détartrant, déboucheur, décapant, cire, encaustique, produit pour le parquet, produit à lessiver, insecticide, anti-moustique, anti-mites, raticide, spray anti-insectes, cafard, antifourmi, 
    savon, savon liquide, savon de marseille, savon pour les mains, gel douche, shampoing, shampooing, après-shampoing, masque capillaire, gel coiffant, laque, dentifrice, brosse à dents, brossette, fil dentaire, bain de bouche, déodorant, déo, rasoir, lame de rasoir, mousse à raser, gel à raser, après-rasage, coton, coton-tige, cotons-tiges, disque de coton, disque démaquillant, démaquillant, eau micellaire, crème solaire, crème hydratante, crème visage, crème de jour, crème de nuit, crème pour les mains, crème pour le corps, crème mains, lait corporel, lotion, baume à lèvres, huile de massage, huile pour le corps, parfum, eau de toilette, maquillage, mascara, rouge à lèvres, fond de teint, vernis à ongles, dissolvant, coupe-ongles, lime à ongles, pince à épiler, brosse à cheveux, peigne, élastique à cheveux, serviette hygiénique, protection hygiénique, tampon, tampons, protège-slip, cup menstruelle, 
    couche, couches, couche bébé, lingette bébé, lingettes bébé, biberon, tétine, sucette bébé, liniment, crème pour le change, savon bébé, shampoing bébé, 
    pansement, pansements, compresse, désinfectant plaie, bétadine, paracétamol, doliprane, ibuprofène, aspirine, spasfon, thermomètre, masque, masque chirurgical, gel hydroalcoolique, sérum physiologique, vitamine, vitamines, magnésium, complément alimentaire, médicament, antihistaminique, test de grossesse, préservatif, 
    croquette, croquettes, croquettes pour chien, croquettes pour chat, pâtée, pâtée pour chat, pâtée pour chien, litière, litière pour chat, friandise pour chien, os à mâcher, graines pour oiseaux, nourriture pour poissons, 
    mop, spray désinfectant, produit pour les vitres, tablette effervescente, désodorisant frigo, sac aspirateur, filtre à café, filtre à eau, cartouche filtrante, filtre, charbon, charbon de bois, allume-feu, barbecue, gaz, cartouche de gaz, bouteille de gaz, terreau, engrais, graine de fleurs, fleur, bouquet, plante, pot de fleurs, 
    kippa, tefillin, bougie de yahrzeit, veilleuse de yahrzeit, mèche, mèches, huile pour bougies, bougies d'allumage, nerot, nerot shabbat, tsitsit, hallah cover, couvre-hallah, plat à shabbat
  `,
  bakery: `
    hallot, challot, pâtisserie,
    pain, baguette, baguette tradition, pain complet, pain de campagne, pain aux céréales, pain au levain, pain de mie, pain burger, pain à hot-dog, pain hamburger, pain à sandwich, pain pita, pita, pitot, laffa, lafa, naan, nan, chapati, tortilla, wrap, galette de blé, pain plat, pain libanais, pain arabe, khobz, matlouh, batbout, msemen, mlaoui, harcha, pain azyme frais, 
    challah, hallah, halla, pain de shabbat, pain tressé, petit pain, pain au lait, pain viennois, brioche, brioche tressée, bagel, bagels, ciabatta, focaccia, fougasse, pain d'épeautre, pain de seigle, pain sans gluten, pain aux noix, pain aux olives, pain suédois frais, pain de campagne tranché, pain rustique, pain polaire, 
    croissant, pain au chocolat, pain aux raisins, chausson aux pommes, chausson, palmier feuilleté, viennoiserie, danoise, kouign-amann, éclair, religieuse, mille-feuille, tartelette, tarte, tarte aux fruits, tarte au citron, flan pâtissier, paris-brest, saint-honoré, opéra, forêt-noire, fraisier, framboisier, gâteau, gâteau au chocolat, gâteau d'anniversaire, cake, muffin, cupcake, donut, beignet, sufganiyot, sufganiya, rugelach, babka, burekas, bourekas, boureka, feuilleté, pizza boulangerie, quiche boulangerie, 
    pâte feuilletée, pâte brisée, pâte sablée, pâte à pizza, pâte à tarte, pâte filo, feuille de brick, feuilles de brick, brick, pâte phyllo, pâte à beignets, pâte à pain, pâte à strudel, kadaïf, kataifi, galette des rois, bûche de noël, meringue, macaron, canelé, financier, tuile, langue de chat, cannelé
  `,
  other: ``,
};

// ---------- normalisation ----------
const STOP = new Set(["de", "du", "des", "d", "la", "le", "les", "l", "au", "aux", "en", "a", "et", "un", "une"]);

/** Minuscules, sans accents ni ligatures, lettres et chiffres seulement. */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
/** Radical d'un mot : sans « s » ou « x » final (carottes → carotte, choux → chou). */
export const stem = (w: string) => (w.length > 3 ? w.replace(/[sx]$/, "") : w);
/** Mots utiles d'un texte, au singulier. */
const tokens = (s: string) =>
  norm(s)
    .split(" ")
    .filter((w) => w && !STOP.has(w))
    .map(stem);

// ---------- index (construit une fois) ----------
type Entry = { aisle: Aisle; display: string; t: string[] };
let words: Map<string, Entry> | null = null; // mots seuls
let phrases: Entry[] | null = null; // expressions de plusieurs mots
let wordList: { stem: string; e: Entry }[] = [];
const ORDER: Aisle[] = ["produce", "meat", "fresh", "grocery", "home", "bakery", "other"];

function build() {
  if (words) return;
  words = new Map();
  phrases = [];
  for (const aisle of ORDER) {
    for (const raw of DATA[aisle].split(",")) {
      const display = raw.trim().replace(/^[’']+/, "");
      if (!display) continue;
      const t = tokens(display);
      if (!t.length) continue;
      const e: Entry = { aisle, display, t };
      if (t.length === 1) {
        if (!words.has(t[0])) words.set(t[0], e); // en cas de doublon, le premier rayon listé gagne
      } else phrases.push(e);
    }
  }
  wordList = [...words.entries()].map(([s, e]) => ({ stem: s, e }));
  // les expressions les plus longues d'abord
  phrases.sort((a, b) => b.t.length - a.t.length);
}

/** Distance d'édition avec transposition (carotet → carotte = 1). */
function dist(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    d[i] = [i];
  }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const maxErr = (len: number) => (len >= 7 ? 2 : len >= 5 ? 1 : 0);

/** Mot du dictionnaire le plus proche d'un mot mal écrit (même première lettre), ou null. */
function nearest(t: string, minLen: number): Entry | null {
  build();
  if (t.length < minLen) return null;
  const max = maxErr(t.length);
  if (!max) return null;
  const prefix = (a: string, b: string) => {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
  };
  let best: Entry | null = null;
  let bestStem = "";
  let bestD = max + 1;
  let tie = false;
  for (const w of wordList) {
    if (w.stem[0] !== t[0]) continue;
    const d = dist(t, w.stem, max);
    if (d > max) continue;
    const better = d < bestD || (d === bestD && prefix(t, w.stem) > prefix(t, bestStem));
    if (better) {
      best = w.e;
      bestStem = w.stem;
      bestD = d;
      tie = false;
    } else if (d === bestD && prefix(t, w.stem) === prefix(t, bestStem) && best && w.e.aisle !== best.aisle) tie = true;
  }
  return best && bestD <= max && !tie ? best : null;
}

// Mots courants qui ne sont pas des fautes (jamais « corrigés » : campagne ≠ champagne)
const COMMON = new Set(
  "campagne nature entier fume rape frais fraiche surgele congele sale sucre doux leger allege extra fin fine gros grosse petit petite grand grande noir noire blanc blanche rouge vert verte jaune rose bleu brun complet complete bio fermier fermiere artisanal traditionnel maison moulu pele coupe tranche hache cuit cuite cru crue sec seche mur mure rotis roti grille grillee pane panee marine marinee epluche lave pret prete original classique special premium qualite format familial".split(" "),
);

// ---------- API ----------
let names: Set<string> | null = null;
let longest = 1;
/** Nombre de mots de l'article connu le plus long qui commence à `from` (0 : aucun). Sert à couper une dictée. */
export function productAt(toks: string[], from: number): number {
  if (!names) {
    names = new Set();
    for (const list of Object.values(DATA))
      for (const raw of list.split(",")) {
        const w = norm(raw).split(" ").filter(Boolean).map(stem);
        if (!w.length || (w.length === 1 && (STOP.has(w[0]) || (COMMON.has(w[0]) && w[0] !== "sucre")))) continue;
        names.add(w.join(" "));
        longest = Math.max(longest, w.length);
      }
  }
  for (let n = Math.min(longest, toks.length - from); n > 0; n--) if (names.has(toks.slice(from, from + n).join(" "))) return n;
  return 0;
}

/** Rayon d'une expression connue de plusieurs mots (« lait de coco », « papier toilette »). */
export function phraseAisle(name: string): Aisle | null {
  build();
  const t = tokens(name);
  for (const p of phrases!) {
    const n = p.t.length;
    for (let i = 0; i + n <= t.length; i++) {
      let ok = true;
      for (let k = 0; k < n; k++) if (t[i + k] !== p.t[k]) { ok = false; break; }
      if (ok) return p.aisle;
    }
  }
  return null;
}

/** Rayon d'un mot connu du dictionnaire (le premier mot reconnu l'emporte : « tarte aux pommes » → tarte). */
export function wordAisle(name: string): Aisle | null {
  build();
  const t = tokens(name);
  for (const w of t) {
    const e = words!.get(w);
    if (e) return e.aisle;
  }
  return null;
}

/** Rayon d'un mot mal écrit (carrote, tomatte, sauçisson…). */
export function fuzzyAisle(name: string): Aisle | null {
  for (const w of tokens(name)) {
    const e = nearest(w, 4);
    if (e) return e.aisle;
  }
  return null;
}

/** Corrige l'orthographe des mots proches d'un mot du dictionnaire (carrotte → carotte). Les mots connus ou inconnus restent tels quels. */
export function correctName(name: string): string {
  build();
  if (phraseAisle(name)) return name; // expression connue : rien à corriger
  return name
    .split(/(\s+)/)
    .map((tok) => {
      if (!tok.trim() || /[\d]/.test(tok) || /[-'’]/.test(tok)) return tok;
      const s = stem(norm(tok));
      if (!s || STOP.has(s) || COMMON.has(s) || words!.has(s)) return tok;
      const e = nearest(s, 6);
      if (!e) return tok;
      const plural = /[sx]$/i.test(tok) && !/[sx]$/.test(e.display);
      const fixed = e.display + (plural ? "s" : "");
      return tok[0] === tok[0].toUpperCase() && tok[0] !== tok[0].toLowerCase() ? fixed.charAt(0).toUpperCase() + fixed.slice(1) : fixed;
    })
    .join("");
}
