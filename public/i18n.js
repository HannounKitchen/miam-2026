/* Hannoun's Kitchen — bascule FR / HE (hébreu, RTL) pour les maquettes.
   Clic sur le drapeau : setLang('he') / setLang('fr').
   Traduit les textes « propres » (chrome, titres, libellés, badges, métas).
   Les longues proses avec <span> imbriqués restent en FR (1re passe). */
(function () {
  "use strict";

  var DICT = {
    // --- Chrome / navigation ---
    "Recherche avancée": "חיפוש מתקדם",
    "Catégories": "קטגוריות",
    "À propos": "אודות",
    "Connectez-vous": "התחברו",
    "Enregistrez vos favoris, composez votre liste de courses et retrouvez vos recettes sur tous vos appareils.": "שמרו מועדפים, הכינו רשימת קניות ומצאו את המתכונים שלכם בכל מכשיר.",
    "Se connecter": "התחברות",
    "Se déconnecter": "התנתקות",
    "Accéder à mon compte": "כניסה לחשבון שלי",
    "Aperçu maquette :": "תצוגת אב-טיפוס:",
    "visiteur": "אורח",
    "connecté": "מחובר",
    "Connecté": "מחובר",
    "Visiteur": "אורח",
    "Mes recettes": "המתכונים שלי",
    "Mes favoris": "המועדפים שלי",
    "Liste de courses": "רשימת קניות",
    "Gestion du compte": "ניהול החשבון",
    "Ajouter une recette": "הוספת מתכון",
    "Mon espace": "האזור שלי",
    "Noam Hannoun": "נעם חנון",
    "Spécial Pourim": "מיוחד לפורים",
    "Rechercher une recette, un ingrédient…": "חיפוש מתכון, מרכיב…",
    "Entrée ↵": "↵",
    "Mon compte": "החשבון שלי",
    "Menu": "תפריט",
    "Retour à l'accueil": "חזרה לדף הבית",
    "Retirer": "הסרה",
    "Ajouter à l'écran d'accueil": "הוספה למסך הבית",
    "Accès direct à Hannoun's Kitchen, comme une appli.": "גישה מהירה ל-Hannoun's Kitchen, כמו אפליקציה.",
    "Plus tard": "אחר כך",

    // --- Pied de page ---
    "Explorer": "עיון",
    "Le site": "האתר",
    "Toutes les recettes": "כל המתכונים",
    "À la une": "מומלצים",
    "Fêtes juives": "חגי ישראל",
    "Rechercher une recette": "חיפוש מתכון",
    "Mentions légales": "תנאי שימוש",
    "Cuisine familiale transmise avec amour — française, séfarade, ashkénaze et du Moyen-Orient. 127 recettes à partager.": "מטבח משפחתי שעובר באהבה — צרפתי, ספרדי, אשכנזי ומזרח-תיכוני. 127 מתכונים לשיתוף.",
    "© 2026 Hannoun's Kitchen — Tous droits réservés": "© 2026 Hannoun's Kitchen — כל הזכויות שמורות",
    "Créé par Noam Hannoun": "נבנה על ידי נעם חנון",

    // --- Accueil ---
    "Cuisine de famille": "מטבח משפחתי",
    "Des plats français, séfarades, ashkénazes et du Moyen-Orient, à cuisiner, transmettre et partager.": "מנות צרפתיות, ספרדיות, אשכנזיות ומזרח-תיכוניות — לבשל, להעביר הלאה ולשתף.",
    "Parcourir les recettes": "עיון במתכונים",
    "Une recette au hasard": "מתכון אקראי",
    "Coup de cœur": "מומלץ במיוחד",
    "Pourim": "פורים",
    "Dernières recettes": "מתכונים אחרונים",
    "Tout voir →": "לכל המתכונים →",
    "Parcourir par catégorie": "עיון לפי קטגוריה",
    "Entrées": "מנות ראשונות",
    "Plats": "מנות עיקריות",
    "Desserts": "קינוחים",
    "Une cuisine de famille": "מטבח של משפחה",
    "De génération en génération, la famille Hannoun réunit ses recettes préférées — des classiques séfarades aux douceurs ashkénazes, en passant par les saveurs du Moyen-Orient. Chaque plat raconte une histoire, une fête, un moment partagé autour de la table.": "מדור לדור, משפחת חנון אוספת את המתכונים האהובים עליה — מהקלאסיקות הספרדיות ועד המתוקים האשכנזיים, דרך טעמי המזרח התיכון. כל מנה מספרת סיפור, חג, רגע משותף סביב השולחן.",
    "Découvrir l'histoire →": "לגלות את הסיפור →",
    "Cuisiner pour les fêtes": "לבשל לחגים",
    "Roch Hachana": "ראש השנה",
    "Yom Kippour": "יום כיפור",
    "Souccot": "סוכות",
    "Hanouka": "חנוכה",
    "Pessah": "פסח",
    "Chavouot": "שבועות",
    "Les plus appréciées": "הפופולריים ביותר",
    "Les recettes les plus consultées et aimées par la communauté — un bon point de départ.": "המתכונים הנצפים והאהובים ביותר בקהילה — נקודת פתיחה מצוינת.",

    // --- Difficulté ---
    "Facile": "קל",
    "Moyen": "בינוני",
    "Difficile": "מורכב",

    // --- Titres de recettes ---
    "Feuilleté à la viande": "מאפה בשר",
    "Oreilles d'Haman": "אוזני המן",
    "Poulet au citron": "עוף בלימון",
    "Boulettes sauce tomate": "קציצות ברוטב עגבניות",
    "Couscous aux légumes": "קוסקוס ירקות",
    "Pain challah tressé": "חלה קלועה",
    "Tarte aux citrons": "טארט לימון",
    "Gâteau aux amandes": "עוגת שקדים",
    "Soupe de lentilles corail": "מרק עדשים כתומות",
    "Bourekas aux épinards": "בורקס תרד",
    "Houmous maison": "חומוס בית",
    "Salade d'oranges à la cannelle": "סלט תפוזים בקינמון",
    "Salade d'oranges": "סלט תפוזים",
    "Bourekas": "בורקס",
    "Couscous": "קוסקוס",
    "Houmous": "חומוס",
    "Challah": "חלה",
    "Gâteau aux amandes ": "עוגת שקדים ",

    // --- Page recette ---
    "Préparation": "הכנה",
    "Cuisson": "בישול",
    "Repos": "מנוחה",
    "Difficulté": "רמת קושי",
    "Calories": "קלוריות",
    "Protéines": "חלבונים",
    "Ingrédients": "מרכיבים",
    "Portions": "מנות",
    "Pour la pâte": "לבצק",
    "Pour la farce": "למילוי",
    "Ajouter aux courses": "הוספה לקניות",
    "Mes notes": "ההערות שלי",
    "Astuce du chef": "הטיפ של השף",
    "Partager": "שיתוף",
    "Partager sur WhatsApp": "שיתוף ב-WhatsApp",
    "Ajouter aux favoris": "הוספה למועדפים",
    "Calories et protéines estimées automatiquement, par portion.": "קלוריות וחלבונים מחושבים אוטומטית, למנה.",
    "Photo de l'étape": "תמונת השלב",
    "Accueil": "דף הבית",
    "Accueil · Plats · ": "דף הבית · מנות עיקריות · ",
    "La recette de famille, croustillante et dorée. Une pâte fine qui enveloppe une farce parfumée à la viande et aux oignons confits.": "מתכון המשפחה, פריך וזהוב. בצק דק שעוטף מילוי בשר מתובל עם בצל מקורמל.",
    "✓ Ajouté — exporter ?": "✓ נוסף — לייצא?",
    "Ajouté à votre liste de courses": "נוסף לרשימת הקניות שלך",
    "Exporter aussi vers": "ייצוא גם אל",
    "Ouvre une note": "פותח פתק",
    "Ajoute à une note": "מוסיף לפתק",
    "Une tâche par article": "משימה לכל פריט",

    // --- Liste de courses ---
    "Ma liste de courses": "רשימת הקניות שלי",
    "12 articles — issus de vos recettes et de vos ajouts": "12 פריטים — מהמתכונים שלך ומההוספות שלך",
    "Exporter": "ייצוא",
    "Exporter la liste vers": "ייצוא הרשימה אל",
    "Vider les articles cochés": "ניקוי הפריטים המסומנים",
    "Ajouter un article…": "הוספת פריט…",
    "Ajouter": "הוספה",
    "Fruits & légumes": "פירות וירקות",
    "Épicerie": "מכולת",
    "Frais": "מקרר",
    "Boulangerie": "מאפייה",
    "Crée une note avec tous les articles": "יוצר פתק עם כל הפריטים",
    "Ajoute la liste à une note": "מוסיף את הרשימה לפתק",
    "Citrons": "לימונים",
    "Oignons": "בצל",
    "Épinards": "תרד",
    "Oranges": "תפוזים",
    "Semoule": "סולת",
    "Pois chiches": "גרגירי חומוס",
    "Amandes": "שקדים",
    "Cannelle": "קינמון",
    "Œufs": "ביצים",
    "Beurre": "חמאה",
    "Farine": "קמח",

    // --- À propos ---
    "La famille Hannoun aux fourneaux": "משפחת חנון במטבח",
    "La cuisine d'une famille": "המטבח של משפחה",
    "Trois héritages — ashkénaze, séfarade et la cuisine professionnelle française — réunis autour d'une même table.": "שלושה מורשות — אשכנזית, ספרדית והמטבח המקצועי הצרפתי — נפגשות סביב שולחן אחד.",

    // --- Gestion du compte ---
    "Gérez votre profil, votre connexion et vos préférences.": "נהלו את הפרופיל, ההתחברות וההעדפות שלכם.",
    "Profil": "פרופיל",
    "Connexion & sécurité": "התחברות ואבטחה",
    "Préférences": "העדפות",
    "Mes données": "הנתונים שלי",
    "Zone sensible": "אזור רגיש",
    "Photo de profil": "תמונת פרופיל",
    "JPG ou PNG, 2 Mo maximum": "JPG או PNG, עד 2 מ״ב",
    "Changer": "החלפה",
    "Nom": "שם",
    "Modifier": "עריכה",
    "Adresse e-mail": "כתובת אימייל",
    "Numéro de téléphone": "מספר טלפון",
    "Non renseigné": "לא הוזן",
    "Mot de passe": "סיסמה",
    "Google": "Google",
    "Apple": "Apple",
    "Appareils connectés": "מכשירים מחוברים",
    "Fermer la session sur tous les autres appareils": "ניתוק מכל שאר המכשירים",
    "Déconnecter": "ניתוק",
    "Langue du site": "שפת האתר",
    "Langue d'affichage par défaut": "שפת תצוגה ברירת מחדל",
    "Nouvelles recettes par e-mail": "מתכונים חדשים במייל",
    "Être prévenu des dernières recettes": "קבלת עדכון על מתכונים חדשים",
    "Rappels de liste de courses": "תזכורות רשימת קניות",
    "Avant le Chabbat et les fêtes": "לפני שבת וחגים",
    "Favoris & liste de courses": "מועדפים ורשימת קניות",
    "Synchronisés sur tous vos appareils": "מסונכרנים בכל המכשירים",
    "Activé": "פעיל",
    "Télécharger mes données": "הורדת הנתונים שלי",
    "Recevoir une copie de votre compte": "קבלת עותק של החשבון",
    "Télécharger": "הורדה",
    "Supprimer mon compte": "מחיקת החשבון שלי",
    "Suppression définitive de toutes vos données": "מחיקה סופית של כל הנתונים שלך",
    "Supprimer": "מחיקה",

    // --- Ajouter une recette ---
    "Nouvelle recette": "מתכון חדש",
    "Remplissez les champs, ajoutez vos ingrédients et vos étapes, puis enregistrez.": "מלאו את השדות, הוסיפו מרכיבים ושלבים, ואז שמרו.",
    "Ajouter une photo": "הוספת תמונה",
    "Titre de la recette": "שם המתכון",
    "Petite description": "תיאור קצר",
    "Informations": "פרטים",
    "Difficulté ": "רמת קושי ",
    "Catégorie": "קטגוריה",
    "Type (casher)": "סוג (כשרות)",
    "Étapes": "שלבים",
    "Décrivez cette étape…": "תארו את השלב…",
    "+ Ajouter un ingrédient": "+ הוספת מרכיב",
    "+ Ajouter une étape": "+ הוספת שלב",
    "Enregistrer la recette": "שמירת המתכון",
    "Enregistrer dans mes recettes": "שמירה במתכונים שלי",
    "Brouillon": "טיוטה",
    "Proposer cette recette à Hannoun's Kitchen": "הצעת המתכון ל-Hannoun's Kitchen",
    "Publier la recette": "פרסום המתכון",
    "Publier sur le site": "פרסום באתר",

    // --- Connexion ---
    "Bon retour": "ברוכים השבים",
    "Connectez-vous pour accéder à votre compte.": "התחברו כדי לגשת לחשבון שלכם.",
    "Créer un compte": "יצירת חשבון",
    "Créer mon compte": "יצירת החשבון שלי",
    "Quelques secondes suffisent pour commencer.": "כמה שניות ואפשר להתחיל.",
    "Continuer avec Google": "המשך עם Google",
    "Mot de passe oublié ?": "שכחתם סיסמה?",
    "Votre nom": "השם שלכם",
    "Vos recettes de famille, à portée de main.": "מתכוני המשפחה שלכם, בהישג יד.",
    "Enregistrez vos favoris, composez votre liste de courses et retrouvez vos recettes sur tous vos appareils.\n": "",
    "Retour au site": "חזרה לאתר",

    // --- Titre À propos (scindé par <br>) ---
    "La cuisine": "המטבח",
    "d'une famille": "של משפחה",
    // --- À propos : cartes + contact ---
    "3 cuisines": "3 מטבחים",
    "Séfarade, ashkénaze & française": "ספרדי, אשכנזי וצרפתי",
    "100 % casher": "100% כשר",
    "Toutes les recettes, sans exception": "כל המתכונים, ללא יוצא מן הכלל",
    "De l'express au grand classique": "מהמהיר ועד הקלאסי הגדול",
    "Une question ? Une suggestion ?": "שאלה? הצעה?",
    "Une interrogation sur une recette, une idée à proposer ou un souvenir à partager ? Écrivez-moi, je réponds avec plaisir.": "שאלה על מתכון, רעיון להציע או זיכרון לשתף? כתבו לי, אשמח לענות.",
    "Écrire à Noam": "לכתוב לנעם",
    // --- Gestion du compte (compléments) ---
    "Modifié il y a 3 mois": "שונתה לפני 3 חודשים",
    "Lié — noam@gmail.com": "מקושר — noam@gmail.com",
    "Non lié": "לא מקושר",
    // --- Ajouter une recette (compléments) ---
    "Entrée": "מנה ראשונה",
    "Plat": "מנה עיקרית",
    "Dessert": "קינוח",
    "Accompagnement": "תוספת",
    "Parve": "פרווה",
    "Viande": "בשרי",
    "Lait": "חלבי",
    "(facultatif)": "(רשות)",
    "Vos recettes restent": "המתכונים שלך נשארים",
    "privées": "פרטיים",
    ": vous êtes le seul à les voir dans « Mes recettes ».": ": רק אתה רואה אותם ב«המתכונים שלי».",
    "En tant qu'administrateur, votre recette est": "כמנהל, המתכון שלך",
    "publiée directement": "מתפרסם ישירות",
    "sur le site.": "באתר.",
    "Aperçu du rôle :": "תצוגת תפקיד:",
    "membre": "חבר",
    "/ admin": "/ מנהל",
    // --- Catégories ---
    "Parcourez les 127 recettes par type de plat, par origine ou par fête. Choisissez une catégorie pour voir toutes ses recettes.": "עיינו ב-127 המתכונים לפי סוג מנה, מקור או חג. בחרו קטגוריה כדי לראות את כל המתכונים שלה.",
    "Par type de plat": "לפי סוג מנה",
    "Mezze, salades, feuilletés": "מזטים, סלטים, מאפים",
    "Viandes, poissons, mijotés": "בשרים, דגים, תבשילים",
    "Gâteaux, pâtisseries, douceurs": "עוגות, מאפים, מתוקים",
    "Soupes & veloutés": "מרקים וקרמים",
    "Chaudes et réconfortantes": "חמות ומנחמות",
    "Salades": "סלטים",
    "Fraîches et colorées": "טריות וצבעוניות",
    "Pains & viennoiseries": "לחמים ומאפים",
    "Challah, pains, briochés": "חלה, לחמים, בריוש",
    "Accompagnements": "תוספות",
    "Riz, semoule, légumes": "אורז, סולת, ירקות",
    "Boissons": "משקאות",
    "Thés, sirops, cocktails": "תה, סירופים, קוקטיילים",
    "Par origine": "לפי מקור",
    "Séfarade": "ספרדי",
    "Afrique du Nord & Méditerranée": "צפון אפריקה והים התיכון",
    "Ashkénaze": "אשכנזי",
    "Europe centrale & de l'Est": "מרכז ומזרח אירופה",
    "Moyen-Orient": "המזרח התיכון",
    "Levant & épices": "לבנט ותבלינים",
    "Française": "צרפתי",
    "Classiques de la maison": "קלאסיקות הבית",
    "Pour les fêtes juives": "לחגי ישראל",
    "Chabbat": "שבת",
    // --- Recherche ---
    "Trouver une recette": "למצוא מתכון",
    "Tout": "הכול",
    "⏱ Moins de 30 min": "⏱ פחות מ-30 דק׳",
    "Pour une fête": "לחג",
    "recettes": "מתכונים",
    "Trier : les plus récentes": "מיון: החדשים ביותר",
    "Aucune recette trouvée": "לא נמצאו מתכונים",
    "Essayez un autre mot, ou parcourez les": "נסו מילה אחרת, או עיינו ב",
    "catégories": "קטגוריות",
    // --- Mes recettes / Mes favoris ---
    "6 recettes — 4 publiées, 2 brouillons": "6 מתכונים — 4 פורסמו, 2 טיוטות",
    "Toutes": "הכול",
    "Publiées": "שפורסמו",
    "Brouillons": "טיוטות",
    "Publiée": "פורסם",
    "Aucune recette ne correspond.": "אין מתכון תואם.",
    "6 recettes enregistrées — retrouvez-les en un clin d'œil": "6 מתכונים שמורים — תמצאו אותם במבט אחד",
    "Aucun favori ne correspond.": "אין מועדף תואם.",
    // --- divers ---
    "Rechercher": "חיפוש",
    "Recettes populaires": "מתכונים פופולריים",
    "Recettes": "מתכונים",
    "Fêtes": "חגים",
    "Filtrer": "סינון",
    "Résultats": "תוצאות",
    "Tout voir": "לראות הכול"
  };

  // Placeholders d'inputs
  var PH = {
    "Rechercher une recette, un ingrédient…": "חיפוש מתכון, מרכיב…",
    "Ajouter un article…": "הוספת פריט…",
    "vous@exemple.com": "you@example.com",
    "Votre nom": "השם שלכם",
    "Ex. Poulet au citron": "לדוגמה: עוף בלימון",
    "Une phrase qui donne envie…": "משפט שמגרה את התיאבון…",
    "Décrivez cette étape…": "תארו את השלב…",
    "Un conseil, une variante, un accord…": "טיפ, וריאציה, שילוב…",
    "20 min": "20 דק׳",
    "35 min": "35 דק׳",
    "4 pers.": "4 סועדים",
    "Nouvel ingrédient…": "מרכיב חדש…",
    "Ex. 2 citrons": "לדוגמה: 2 לימונים",
    "Ex. 4 cuisses de poulet": "לדוגמה: 4 כרעי עוף",
    "Ex. 1 cuillère à soupe d'huile d'olive": "לדוגמה: כף שמן זית"
  };

  // Unités dans les métas courtes contenant un chiffre
  function units(s) {
    return s
      .replace(/\bmin\b/g, "דק׳")
      .replace(/\bh\b/g, "שע׳")
      .replace(/\bpers\.?/g, "סועדים")
      .replace(/\bpièces?\b/g, "יח׳")
      .replace(/\bparts?\b/g, "פרוסות")
      .replace(/\bpains?\b/g, "כיכרות")
      .replace(/\brecettes?\b/g, "מתכונים")
      .replace(/\barticles?\b/g, "פריטים")
      .replace(/\bkcal\b/g, "קק״ל")
      .replace(/\bg\b/g, "ג׳")
      .replace(/\bkg\b/g, "ק״ג")
      .replace(/\bcl\b/g, "מ״ל")
      .replace(/\bcatégories?\b/g, "קטגוריות")
      .replace(/\btraditions?\b/g, "מסורות")
      .replace(/\boccasions?\b/g, "אירועים")
      .replace(/\bparts?\b/g, "פרוסות");
  }

  var textNodes = [], phEls = [], attrEls = [], ready = false;
  var ATTRS = ["title", "aria-label"];

  function collect() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = tw.nextNode())) {
      var p = n.parentNode;
      if (p && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) continue;
      if (!n.nodeValue.trim()) continue;
      n.__fr = n.nodeValue;
      textNodes.push(n);
    }
    var els = document.querySelectorAll("[placeholder]");
    for (var i = 0; i < els.length; i++) {
      els[i].__phfr = els[i].getAttribute("placeholder");
      phEls.push(els[i]);
    }
    var ael = document.querySelectorAll("[title],[aria-label]");
    for (var a = 0; a < ael.length; a++) {
      var store = {};
      for (var b = 0; b < ATTRS.length; b++) {
        var v = ael[a].getAttribute(ATTRS[b]);
        if (v !== null) store[ATTRS[b]] = v;
      }
      ael[a].__attrfr = store;
      attrEls.push(ael[a]);
    }
    ready = true;
  }

  function injectRTL(on) {
    var id = "hk-rtl-style", ex = document.getElementById(id);
    if (!on) { if (ex) ex.remove(); return; }
    // Polices hébraïques (titres : Frank Ruhl Libre ; texte : Heebo) — chargées une seule fois
    if (!document.getElementById("hk-he-fonts")) {
      var lk = document.createElement("link");
      lk.id = "hk-he-fonts";
      lk.rel = "stylesheet";
      lk.href = "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;600;700&family=Heebo:wght@400;500;600&display=swap";
      document.head.appendChild(lk);
    }
    if (ex) return;
    var st = document.createElement("style");
    st.id = id;
    st.textContent =
      'html[dir="rtl"] .fab{right:auto;left:max(22px,calc((100vw - 1120px)/2 - 62px))}' +
      'html[dir="rtl"] .fab .tip{right:auto;left:calc(100% + 14px)}' +
      'html[dir="rtl"] .a2hs{direction:rtl}' +
      'html[dir="rtl"] .kicker{direction:rtl}' +
      'html[dir="rtl"] body{text-align:right}' +
      'html[dir="rtl"] .foot-bottom,html[dir="rtl"] .foot-brand,html[dir="rtl"] .foot{text-align:center}' +
      /* Polices : texte hébreu en Heebo, titres en Frank Ruhl Libre (vraie police hébraïque) */
      'html[dir="rtl"] body{font-family:"Heebo","Geist",system-ui,sans-serif}' +
      'html[dir="rtl"] .serif,html[dir="rtl"] .ed-ttl,html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3{font-family:"Frank Ruhl Libre",Georgia,serif}' +
      /* En-tête : la marque « Hannoun\'s Kitchen » reste en latin (Fraunces, LTR), à droite */
      'html[dir="rtl"] .bar>.logo{direction:ltr;font-family:"Fraunces",Georgia,serif}' +
      'html[dir="rtl"] .drawer .logo{font-family:"Frank Ruhl Libre",Georgia,serif}' +
      'html[dir="rtl"] nav.links{margin-left:0;margin-right:14px}' +
      'html[dir="rtl"] .right{margin-left:0;margin-right:auto}' +
      'html[dir="rtl"] .season-arr{display:inline-block;transform:scaleX(-1)}' +
      /* Menu (tiroir) : entre par la gauche en hébreu (le bouton ☰ est à gauche) */
      'html[dir="rtl"] .drawer{right:auto;left:0;transform:translateX(-100%);box-shadow:10px 0 44px rgba(0,0,0,.16)}' +
      'html[dir="rtl"] .drawer.open{transform:translateX(0)}' +
      /* Menu déroulant de recherche (ordi) : ancré à droite, s\'ouvre vers la gauche */
      'html[dir="rtl"] .qsearch-panel{left:auto;right:0}';
    document.head.appendChild(st);
  }

  // Traduit un seul nœud de texte selon sa valeur française mémorisée.
  function trText(node, rtl) {
    var fr = node.__fr, key = fr.trim();
    if (!rtl) { node.nodeValue = fr; return; }
    var tr = DICT[key];
    if (tr === undefined && /\d/.test(key) && key.length <= 16) tr = units(key);
    if (tr !== undefined && tr !== key) {
      node.nodeValue = fr.match(/^\s*/)[0] + tr + fr.match(/\s*$/)[0];
    } else {
      node.nodeValue = fr;
    }
  }
  function trPh(el, rtl) {
    var pfr = el.__phfr;
    el.setAttribute("placeholder", rtl && PH[pfr] !== undefined ? PH[pfr] : pfr);
  }
  function trAttr(el, rtl) {
    var store = el.__attrfr;
    for (var b = 0; b < ATTRS.length; b++) {
      if (store[ATTRS[b]] === undefined) continue;
      var ofr = store[ATTRS[b]], tv = DICT[ofr.trim()];
      el.setAttribute(ATTRS[b], rtl && tv !== undefined ? tv : ofr);
    }
  }

  // Traduit un sous-arbre ajouté dynamiquement (résultats de recherche, bandeaux…).
  function trSubtree(root, rtl) {
    if (root.nodeType === 3) {
      var p = root.parentNode;
      if (p && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) return;
      if (!root.nodeValue.trim()) return;
      if (root.__fr === undefined) root.__fr = root.nodeValue;
      trText(root, rtl);
      return;
    }
    if (root.nodeType !== 1) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var pp = n.parentNode;
      if (pp && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(pp.nodeName)) continue;
      if (!n.nodeValue.trim()) continue;
      if (n.__fr === undefined) n.__fr = n.nodeValue;
      trText(n, rtl);
    }
    if (root.querySelectorAll) {
      var phs = root.querySelectorAll("[placeholder]");
      for (var i = 0; i < phs.length; i++) {
        if (phs[i].__phfr === undefined) phs[i].__phfr = phs[i].getAttribute("placeholder");
        trPh(phs[i], rtl);
      }
      var ats = root.querySelectorAll("[title],[aria-label]");
      for (var j = 0; j < ats.length; j++) {
        if (ats[j].__attrfr === undefined) {
          var st = {};
          for (var b = 0; b < ATTRS.length; b++) { var v = ats[j].getAttribute(ATTRS[b]); if (v !== null) st[ATTRS[b]] = v; }
          ats[j].__attrfr = st;
        }
        trAttr(ats[j], rtl);
      }
    }
  }

  var curRtl = false, observer = null;

  function apply(lang) {
    if (!ready) collect();
    var rtl = (lang === "he");
    curRtl = rtl;
    var h = document.documentElement;
    h.setAttribute("lang", rtl ? "he" : "fr");
    h.setAttribute("dir", rtl ? "rtl" : "ltr");
    document.body.classList.toggle("he", rtl);

    for (var i = 0; i < textNodes.length; i++) trText(textNodes[i], rtl);
    for (var j = 0; j < phEls.length; j++) trPh(phEls[j], rtl);
    for (var a = 0; a < attrEls.length; a++) trAttr(attrEls[a], rtl);

    var flags = document.querySelectorAll(".langtog a[data-lang]");
    for (var k = 0; k < flags.length; k++) {
      flags[k].classList.toggle("on", flags[k].getAttribute("data-lang") === lang);
    }
    try { localStorage.setItem("hk_lang", lang); } catch (e) {}
    injectRTL(rtl);
    // Traduction terminée : on révèle la page (fin de l'amorce anti-flash)
    document.documentElement.classList.remove("hk-boot-he");
  }

  window.setLang = function (l) { apply(l === "he" ? "he" : "fr"); };

  // Traduit aussi le contenu créé par JavaScript après le chargement.
  function startObserver() {
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(function (muts) {
      for (var m = 0; m < muts.length; m++) {
        var added = muts[m].addedNodes;
        for (var x = 0; x < added.length; x++) trSubtree(added[x], curRtl);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    collect();
    var saved = null;
    try { saved = localStorage.getItem("hk_lang"); } catch (e) {}
    apply(saved === "he" ? "he" : "fr");
    startObserver();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
