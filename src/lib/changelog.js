/* Historique des mises à jour, affiché aux personnes connectées (#/changelog).
   La première entrée définit aussi le numéro de version affiché dans l'application. */
export const CHANGELOG = [
  {
    v: '0.21', date: '2026-12-17',
    fr: ["Écran public sur un autre ordinateur : ouvrez la session sur l'ordinateur relié au projecteur (même compte, bouton « 🖥️ Écran public » dans le détail de session) pendant que la console d'animation tourne sur le vôtre — l'écran suit la console en direct via le serveur (questions, minuteur, révélations, bingos, écran d'accueil). Sur un seul ordinateur, rien ne change : le canal local reste utilisé."],
    en: ['Public display on another computer: open the session on the computer connected to the projector (same account, “🖥️ Public display” button in the session details) while the presenter console runs on yours — the display follows the console live through the server (questions, timer, reveals, bingos, welcome screen). On a single computer, nothing changes: the local channel is still used.'],
    de: ['Publikumsbildschirm auf einem anderen Computer: Öffnen Sie die Session auf dem Computer am Beamer (gleiches Konto, Schaltfläche «🖥️ Publikumsbildschirm» in den Sitzungsdetails), während die Moderationskonsole auf Ihrem läuft — der Bildschirm folgt der Konsole live über den Server (Fragen, Countdown, Aufdeckungen, Bingos, Begrüssungsbildschirm). Auf einem einzigen Computer ändert sich nichts.']
  },
  {
    v: '0.20', date: '2026-12-17',
    fr: ["Modifier une session après sa création, sans toucher aux grilles ni au QR code : « ⟲ Actualiser » recharge le contenu des questions depuis la banque (corrections de texte, images, réponses) — en cours de partie, seules les questions pas encore posées sont actualisées ; « ➕ Ajouter » insère des questions en fin de session, hors grilles (posées et comptées au score, sans cocher de case — signalées ⭐ à l'écran public et dans l'éditeur). Les grilles imprimées, les grilles numériques, celles des retardataires et le code de salle restent strictement inchangés."],
    en: ['Edit a session after it has been created, without touching the cards or the QR code: “⟲ Refresh” reloads question content from the bank (text fixes, pictures, answers) — mid-game, only questions not yet asked are refreshed; “➕ Add” appends questions at the end of the session, off-card (asked and scored, without ticking any cell — flagged ⭐ on the public display and in the editor). Printed cards, digital cards, latecomers\u2019 cards and the room code remain strictly unchanged.'],
    de: ['Eine Session nach der Erstellung ändern, ohne Karten oder QR-Code anzutasten: «⟲ Aktualisieren» lädt den Frageninhalt aus der Sammlung neu (Textkorrekturen, Bilder, Antworten) — im laufenden Spiel nur noch nicht gestellte Fragen; «➕ Hinzufügen» hängt Fragen ans Ende der Session an, ohne Kartenbezug (gestellt und gewertet, ohne ein Feld anzukreuzen — mit ⭐ auf Publikumsbildschirm und im Editor markiert). Gedruckte Karten, digitale Karten, Nachzügler-Karten und der Saalcode bleiben strikt unverändert.']
  },
  {
    v: '0.19', date: '2026-12-16',
    fr: ["Jauge d'hébergement dans les Réglages (admin) : la bande passante servie est mesurée par l'application et cumulée par mois — barre de progression sur le quota gratuit de Render (5 Go/mois) avec repères 80/95 %, projection de fin de mois, mois précédent, et alerte email automatique aux administrateur·trices à 80 % puis 95 %. De quoi voir venir, sans jamais découvrir un site suspendu."],
    en: ['Hosting gauge in Settings (admin): served bandwidth is measured by the application and accumulated per month — progress bar against Render’s free quota (5 GB/month) with 80/95% marks, end-of-month projection, previous month, and automatic email alerts to administrators at 80% then 95%. See it coming — never discover a suspended site.'],
    de: ['Hosting-Anzeige in den Einstellungen (Admin): Die ausgelieferte Bandbreite wird von der Anwendung gemessen und monatlich kumuliert — Fortschrittsbalken gegen das Gratis-Kontingent von Render (5 GB/Monat) mit 80/95-%-Marken, Monatsend-Prognose, Vormonat und automatischer E-Mail-Warnung an Administrator/innen bei 80 % und 95 %. Kommen sehen — nie eine ausgesetzte Site entdecken.']
  },
  {
    v: '0.18', date: '2026-12-16',
    fr: ["Démo publique en libre accès (#/essai, bouton « 🎮 Essayer la démo » sur la page d'accueil) : une mini-partie solo sans compte — 9 questions de la série #démonstration, grille 3×3 qui se coche à chaque bonne réponse, explication après chaque question, BINGO et score final. Rien n'est enregistré ; seules les questions publiées d'espaces partagés portant le mot-clé #démonstration y apparaissent."],
    en: ['Open public demo (#/essai, “🎮 Try the demo” button on the landing page): a solo mini-game without an account — 9 questions from the #démonstration series, a 3×3 card that ticks on every correct answer, explanation after each question, BINGO and final score. Nothing is recorded; only published questions from shared workspaces tagged #démonstration appear there.'],
    de: ['Offene öffentliche Demo (#/essai, Schaltfläche «🎮 Demo ausprobieren» auf der Startseite): ein Solo-Minispiel ohne Konto — 9 Fragen der Serie #démonstration, eine 3×3-Karte, die sich bei jeder richtigen Antwort ankreuzt, Erklärung nach jeder Frage, BINGO und Endergebnis. Nichts wird gespeichert; nur veröffentlichte Fragen aus gemeinsamen Bereichen mit dem Schlagwort #démonstration erscheinen dort.']
  },
  {
    v: '0.17', date: '2026-12-16',
    fr: ["Écran d'accueil sur l'écran public avant la première question : titre de la session, grand QR code avec l'adresse et le code de salle, mode d'emploi en 3 étapes, compteur et prénoms des participants connectés en direct — et une consigne dédiée pour les grilles papier (affiché aussi pour les sessions papier seul, sans QR)."],
    en: ['Welcome screen on the public display before the first question: session title, large QR code with the address and room code, 3-step how-to, live counter and first names of connected participants — plus a dedicated line for paper cards (also shown for paper-only sessions, without QR).'],
    de: ['Begrüssungsbildschirm auf dem Publikumsbildschirm vor der ersten Frage: Sitzungstitel, grosser QR-Code mit Adresse und Saalcode, Anleitung in 3 Schritten, Live-Zähler und Vornamen der verbundenen Teilnehmenden — plus ein eigener Hinweis für Papierkarten (auch bei reinen Papier-Sessions, ohne QR).']
  },
  {
    v: '0.16', date: '2026-12-16',
    fr: ["Choisir soi-même les questions d'une session : cochez-les dans la banque puis « 🎯 Créer une session avec la sélection » — toutes les questions cochées et publiées entrent (les filtres par mot-clé, « déjà utilisées » et difficulté fixe ne s'appliquent pas), le planificateur signale celles qui ne peuvent pas entrer et les cas cliniques cochés en partie. Un rappel flottant garde le bouton sous la main quand la liste est longue, et « Modifier la sélection » ramène à la banque avec vos coches.",
         "Éditeur de session : le nouveau bouton 🔍 remplace une question par celle de votre choix (recherche par énoncé, proposition ou #mot-clé), en plus du remplacement au sort ⟳. Les grilles imprimées restent valables.",
         "Planificateur : la création est désormais bloquée, avec un message clair, quand la session compte moins de questions que la grille n'a de cases (16 pour une 4×4, 25 pour une 5×5) ; modifier le nombre de participants met à jour l'estimation du premier bingo."],
    en: ['Choose a session’s questions yourself: tick them in the bank, then “🎯 Create a session from the selection” — every ticked and published question enters (keyword, “previously used” and fixed-difficulty filters do not apply); the planner reports those that cannot enter and clinical cases that are only partly ticked. A floating reminder keeps the button at hand in a long list, and “Edit the selection” takes you back to the bank with your ticks.',
         'Session editor: the new 🔍 button replaces a question with one you choose (search by statement, option or #keyword), in addition to the random ⟳ replacement. Printed cards stay valid.',
         'Planner: creation is now blocked, with a clear message, when the session has fewer questions than the card has cells (16 for a 4×4, 25 for a 5×5); changing the number of participants updates the first-bingo estimate.'],
    de: ['Fragen einer Sitzung selbst auswählen: in der Fragenbank ankreuzen, dann «🎯 Sitzung aus der Auswahl erstellen» — alle angekreuzten und veröffentlichten Fragen kommen hinein (Filter nach Schlagwort, «bereits verwendet» und fester Schwierigkeit gelten nicht); der Planer meldet Fragen, die nicht aufgenommen werden können, und nur teilweise angekreuzte klinische Fälle. Ein schwebender Hinweis hält die Schaltfläche bei langer Liste griffbereit, und «Auswahl ändern» führt mit Ihren Häkchen zurück zur Fragenbank.',
         'Sitzungs-Editor: Die neue Schaltfläche 🔍 ersetzt eine Frage durch eine Frage Ihrer Wahl (Suche nach Frage, Antwort oder #Schlagwort), zusätzlich zum Zufallsersatz ⟳. Gedruckte Karten bleiben gültig.',
         'Planer: Das Erstellen ist jetzt mit klarer Meldung gesperrt, wenn die Sitzung weniger Fragen hat als die Karte Felder (16 bei 4×4, 25 bei 5×5); eine Änderung der Teilnehmerzahl aktualisiert die Schätzung des ersten Bingos.']
  },
  {
    v: '0.15', date: '2026-12-14',
    fr: ["Cas cliniques garantis complets en session : un cas entre désormais entier ou pas du tout — jamais coupé par la limite du nombre de questions, et écarté avec une alerte claire du planificateur si une de ses questions ne passe pas le filtre (mot-clé manquant, brouillon non publié…). L'ordre des questions du cas et leur enchaînement consécutif restent garantis, y compris en difficulté progressive ou équilibrée. Le remplacement aléatoire dans l'éditeur de session n'injecte plus de question de cas isolée, et le planificateur avertit que les grilles thématiques ne groupent pas les cas."],
    en: ['Clinical cases guaranteed complete in sessions: a case now enters whole or not at all — never cut off by the question-count limit, and left out with a clear planner warning when one of its questions fails the filter (missing keyword, unpublished draft…). Case question order and consecutive display remain guaranteed, including with progressive or balanced difficulty. Random replacement in the session editor no longer injects a lone case question, and the planner warns that thematic cards do not keep cases grouped.'],
    de: ['Klinische Fälle garantiert vollständig in Sessions: Ein Fall kommt jetzt ganz oder gar nicht — nie durch das Fragenlimit abgeschnitten, und mit klarer Planer-Warnung ausgeschlossen, wenn eine seiner Fragen den Filter nicht passiert (fehlendes Schlagwort, unveröffentlichter Entwurf…). Reihenfolge und lückenlose Abfolge der Fallfragen bleiben garantiert, auch bei progressiver oder ausgewogener Schwierigkeit. Der Zufallsersatz im Session-Editor fügt keine einzelne Fallfrage mehr ein, und der Planer warnt, dass thematische Karten Fälle nicht gruppieren.']
  },
  {
    v: '0.14', date: '2026-12-14',
    fr: ["Espaces de travail : chaque utilisateur·trice dispose de son espace personnel (questions, sessions et mots-clés propres, publication directe) et peut être membre d'espaces partagés où plusieurs auteur·es travaillent sur une même banque — la banque actuelle devient l'espace partagé « Banque commune », rien ne change pour les contenus existants.",
         "Sélecteur d'espace dans le menu, gestion des espaces et de leurs membres par l'admin (Réglages), et action « Copier vers… » pour copier des questions sélectionnées (images comprises) vers un autre espace.",
         "Toutes les illustrations (énoncé, réponses en image, explication) s'agrandissent en plein écran d'un clic ou d'une touche — sur l'écran public, les smartphones, la console et l'aperçu ; un nouveau clic (ou Échap) referme."],
    en: ['Workspaces: every user gets a personal workspace (own questions, sessions and keywords, direct publishing) and can be a member of shared workspaces where several authors work on the same bank — the current bank becomes the shared “Banque commune” workspace, nothing changes for existing content.',
         'Workspace switcher in the menu, admin management of workspaces and their members (Settings), and a “Copy to…” action to copy selected questions (pictures included) to another workspace.',
         'Every picture (statement, image answers, explanation) enlarges to full screen with a click or tap — on the public display, phones, console and preview; click again (or Esc) to close.'],
    de: ['Arbeitsbereiche: Jede/r Nutzer/in erhält einen persönlichen Bereich (eigene Fragen, Sessions und Schlagwörter, direkte Veröffentlichung) und kann Mitglied gemeinsamer Bereiche sein, in denen mehrere Autor/innen an derselben Sammlung arbeiten — die bisherige Sammlung wird zum gemeinsamen Bereich «Banque commune», am bestehenden Inhalt ändert sich nichts.',
         'Bereichswahl im Menü, Verwaltung der Bereiche und ihrer Mitglieder durch den Admin (Einstellungen) sowie «Kopieren nach…», um ausgewählte Fragen (inkl. Bilder) in einen anderen Bereich zu kopieren.',
         'Jedes Bild (Frage, Bild-Antworten, Erklärung) lässt sich per Klick oder Tipp bildschirmfüllend vergrössern — auf Publikumsbildschirm, Handys, Konsole und Vorschau; erneuter Klick (oder Esc) schliesst.']
  },
  {
    v: '0.13', date: '2026-12-14',
    fr: ["Bouton « 👁 Aperçu » dans le formulaire de question : relisez la question telle qu'elle apparaîtra à l'écran public, avant et après révélation de la réponse (explication et toutes les images comprises), sans lancer de session."],
    en: ['“👁 Preview” button in the question form: proofread the question exactly as it will appear on the public display, before and after the answer is revealed (explanation and all pictures included), without starting a session.'],
    de: ['Schaltfläche «👁 Vorschau» im Fragenformular: Prüfen Sie die Frage genau so, wie sie auf dem Publikumsbildschirm erscheint, vor und nach Aufdecken der Antwort (inkl. Erklärung und aller Bilder), ohne eine Sitzung zu starten.']
  },
  {
    v: '0.12', date: '2026-12-14',
    fr: ["Illustrations de l'explication : jusqu'à 3 images montrées uniquement après la réponse, avec le commentaire pédagogique (écran public, smartphones, console). Correction au passage : les smartphones recevaient seulement la première illustration d'énoncé et pas les réponses en image.",
         "Affiche A4 téléchargeable (PDF) avec grand QR code et code de session, pour l'entrée de salle ou les tables — bouton dans le détail de session.",
         "Rappel discret permanent sur l'écran public (mini QR + code en bas à droite) : les retardataires peuvent rejoindre à tout moment, en cours de partie, sur smartphone ou avec une grille papier restante.",
         "Correctif : la banque de questions s'affichait vide pour les questions créées avant la v0.11."],
    en: ['Explanation pictures: up to 3 images shown only after the answer, with the teaching comment (public display, phones, console). Also fixed: phones only received the first statement picture and no image answers.',
         'Downloadable A4 poster (PDF) with a large QR code and the session code, for the room entrance or tables — button in the session details.',
         'Discreet permanent reminder on the public display (mini QR + code, bottom right): latecomers can join at any time, mid-game, on a phone or with a remaining paper card.',
         'Fix: the question bank appeared empty for questions created before v0.11.'],
    de: ['Abbildungen der Erklärung: bis zu 3 Bilder, die erst nach der Antwort mit dem Lehrkommentar gezeigt werden (Publikumsbildschirm, Handys, Konsole). Zudem behoben: Handys erhielten nur das erste Fragebild und keine Bild-Antworten.',
         'Herunterladbares A4-Plakat (PDF) mit grossem QR-Code und Sitzungscode, für den Saaleingang oder die Tische — Schaltfläche in den Sitzungsdetails.',
         'Dezenter Dauerhinweis auf dem Publikumsbildschirm (Mini-QR + Code unten rechts): Nachzügler können jederzeit beitreten, auch mitten im Spiel, per Smartphone oder mit einer übrigen Papierkarte.',
         'Korrektur: Die Fragenbank erschien leer für Fragen, die vor v0.11 erstellt wurden.']
  },
  {
    v: '0.11', date: '2026-12-14',
    fr: ["Réponses en image : chaque proposition peut être une image (tracés ECG, radiographies…) avec légende facultative — affichée sur l'écran public, le smartphone et la console.",
         "Jusqu'à 3 illustrations par question (JPEG/PNG) : ajout multiple dans le formulaire, affichage côte à côte sur l'écran public, empilé sur smartphone ; collections et duplication incluses.",
         "Nouveau réglage de session « Classement » : podium (3 premiers), classement complet de tou·tes les participant·es, ou aucun classement (esprit détente)."],
    en: ['Image answers: each option can be an image (ECG tracings, X-rays…) with an optional caption — shown on the public display, phones and the console.',
         'Up to 3 pictures per question (JPEG/PNG): multiple upload in the form, side-by-side on the public display, stacked on phones; collections and duplication included.',
         'New session setting “Ranking”: podium (top 3), full ranking of all participants, or no ranking (relaxed spirit).'],
    de: ['Bild-Antworten: Jede Antwortoption kann ein Bild sein (EKG-Kurven, Röntgenbilder…) mit optionaler Beschriftung — auf Publikumsbildschirm, Handy und Konsole angezeigt.',
         'Bis zu 3 Abbildungen pro Frage (JPEG/PNG): Mehrfach-Upload im Formular, nebeneinander auf dem Publikumsbildschirm, gestapelt am Handy; Sammlungen und Duplizieren inbegriffen.',
         'Neue Sitzungseinstellung «Rangliste»: Podest (Top 3), vollständige Rangliste aller Teilnehmenden oder keine Rangliste (entspannter Geist).']
  },
  {
    v: '0.10', date: '2026-08-24',
    fr: ['Export des questions aux formats standards GIFT (Moodle) et QTI 2.1 (ILIAS, OpenOlat…), import de fichiers .gift — Réglages → Collections.',
         "Page vitrine publique avant connexion (présentation, charte, licences), épurée et trilingue.",
         "Bouton 🏠 Quitter pendant l'animation (pause + retour à l'accueil, reprise par le bandeau).",
         "Thème de Noël plus marqué (guirlande, cartes cadeaux, boule dorée), grelots de traîneau dans l'ambiance « Fêtes », nouvelle musique de la vidéo de démonstration."],
    en: ['Question export to standard GIFT (Moodle) and QTI 2.1 formats (ILIAS, OpenOlat…), .gift import — Settings → Collections.',
         'Public landing page before sign-in (presentation, terms, licences), streamlined and trilingual.',
         '🏠 Exit button during live play (pause + back to home, resume via the banner).',
         'More distinctive Christmas theme (garland, gift cards, golden bauble), sleigh bells in the “Festive” ambience, new demo-video soundtrack.'],
    de: ['Fragenexport in die Standardformate GIFT (Moodle) und QTI 2.1 (ILIAS, OpenOlat…), .gift-Import — Einstellungen → Sammlungen.',
         'Öffentliche Vitrine vor der Anmeldung (Vorstellung, Nutzungsordnung, Lizenzen), schlank und dreisprachig.',
         '🏠 Verlassen-Knopf während des Spiels (Pause + zurück zur Startseite, Fortsetzen über das Banner).',
         'Markanteres Weihnachtsthema (Lichterkette, Geschenkkarten, goldene Kugel), Schlittenglocken in der Klangwelt «Festtage», neue Musik des Demo-Videos.']
  },
  {
    v: '0.9', date: '2026-08-22',
    fr: ["Thème saisonnier 🎄 « Chalet de Noël » (4e thème) avec flocons sur l'écran public et ambiance sonore « Fêtes ».",
         'QR codes de participation : détail de session, écran public en salle d\'attente, console présentateur, et sur chaque grille PDF (ouvre la session avec le code de grille pré-rempli).',
         'Mode mixte : un smartphone sans code de grille reçoit toujours une grille neuve, distincte des grilles imprimées (anti-doublon).',
         'Décor de fêtes sur le PDF des grilles lorsque le thème de Noël est actif.'],
    en: ['Seasonal 🎄 “Christmas chalet” theme (4th theme) with snow on the public display and a “Festive” sound ambience.',
         'Join QR codes: session details, public display waiting room, presenter console, and on every printed card (opens the session with the card code pre-filled).',
         'Mixed mode: a phone joining without a card code always gets a brand-new card, distinct from printed ones (no duplicates).',
         'Festive decoration on the cards PDF when the Christmas theme is active.'],
    de: ['Saisonales 🎄 Thema «Weihnachtschalet» (4. Thema) mit Schneeflocken auf dem Publikumsbildschirm und Klangwelt «Festtage».',
         'QR-Codes zur Teilnahme: Sitzungsdetails, Publikumsbildschirm im Wartemodus, Referentenkonsole und auf jeder gedruckten Karte (öffnet die Sitzung mit vorausgefülltem Kartencode).',
         'Gemischter Modus: Ein Smartphone ohne Kartencode erhält immer eine neue, von den gedruckten verschiedene Karte (keine Doppelungen).',
         'Festliche Dekoration auf dem Karten-PDF, wenn das Weihnachtsthema aktiv ist.']
  },
  {
    v: '0.8', date: '2026-08-15',
    fr: ["Chaque question conserve son auteur·e ; les questions générées par IA portent un badge 🤖 et le mot-clé #ia.",
         'Édition en lot des mots-clés (sélection multiple dans la banque).',
         'Corbeille : suppression avec confirmation, restauration possible, vidage définitif par bouton dédié.',
         "Guide de l'animateur traduit en anglais et en allemand ; sous-titres de la vidéo de démonstration en 3 langues.",
         'Séries de questions #en2026 (nouveautés en médecine interne) et #smartermedicine (Top 5 SSMIG) ajoutées à la banque.'],
    en: ['Every question keeps its author; AI-generated questions carry a 🤖 badge and the #ia keyword.',
         'Bulk keyword editing (multi-select in the bank).',
         'Trash: deletion with confirmation, restore, permanent emptying via a dedicated button.',
         'Presenter guide translated into English and German; demo-video subtitles in 3 languages.',
         'Question series #en2026 (internal-medicine updates) and #smartermedicine (SSMIG Top 5) added to the bank.'],
    de: ['Jede Frage behält ihre Autorin/ihren Autor; KI-generierte Fragen tragen ein 🤖-Abzeichen und das Schlagwort #ia.',
         'Stapelbearbeitung der Schlagwörter (Mehrfachauswahl in der Fragenbank).',
         'Papierkorb: Löschen mit Bestätigung, Wiederherstellen, endgültiges Leeren per eigener Schaltfläche.',
         'Referentenhandbuch auf Englisch und Deutsch; Untertitel des Demo-Videos in 3 Sprachen.',
         'Fragenserien #en2026 (Neuigkeiten Innere Medizin) und #smartermedicine (SSMIG Top 5) in der Bank.']
  },
  {
    v: '0.7', date: '2026-08-15',
    fr: ["Vidéo de démonstration (3 min, chapitres cliquables), accessible après connexion depuis l'accueil.",
         "Charte d'utilisation (données non identifiantes, droits d'auteur, IA, bienveillance) à accepter à la première connexion.",
         "Application installable sur smartphone (icône sur l'écran d'accueil).",
         'Site raccordé à docbingo.ch et réinitialisation du mot de passe par email opérationnelle.'],
    en: ['Demo video (3 min, clickable chapters), available after sign-in from the home page.',
         'Terms of use (non-identifying data, copyright, AI, kindness) to accept at first sign-in.',
         'Installable on smartphones (home-screen icon).',
         'Site connected to docbingo.ch and password reset by email up and running.'],
    de: ['Demo-Video (3 Min., anklickbare Kapitel), nach der Anmeldung von der Startseite aus.',
         'Nutzungsordnung (nicht identifizierende Daten, Urheberrecht, KI, Wohlwollen) bei der ersten Anmeldung zu akzeptieren.',
         'Auf dem Smartphone installierbar (Symbol auf dem Startbildschirm).',
         'Website unter docbingo.ch und Passwort-Zurücksetzen per E-Mail in Betrieb.']
  },
  {
    v: '0.1 – 0.6', date: '2026-08-14',
    fr: ["Mise en ligne de DocBingo : banque de questions (saisie, import Excel/Word/texte, génération par IA relue), cas cliniques, sessions paramétrables avec grilles PDF A5 uniques, animation avec mode présentateur double écran, télécommande, boîtier de vote smartphone, bonus/joker, statistiques, synthèse PDF, comptes et validation entre auteur·es, collections partageables, révisions espacées, grilles thématiques, trois thèmes visuels, interface FR/EN/DE, sauvegardes chiffrées hebdomadaires."],
    en: ['DocBingo goes live: question bank (entry, Excel/Word/text import, reviewed AI generation), clinical cases, configurable sessions with unique A5 PDF cards, live play with dual-screen presenter mode, remote control, smartphone voting pad, bonus/joker, statistics, PDF summary, accounts and peer review, shareable collections, spaced repetition, themed cards, three visual themes, FR/EN/DE interface, weekly encrypted backups.'],
    de: ['DocBingo geht online: Fragenbank (Eingabe, Excel/Word/Text-Import, geprüfte KI-Generierung), klinische Fälle, konfigurierbare Sitzungen mit einzigartigen A5-PDF-Karten, Spielleitung mit Zwei-Bildschirm-Modus, Fernbedienung, Smartphone-Abstimmung, Bonus/Joker, Statistiken, PDF-Zusammenfassung, Konten und Peer-Review, teilbare Sammlungen, verteiltes Wiederholen, thematische Karten, drei visuelle Themen, Oberfläche FR/EN/DE, wöchentliche verschlüsselte Sicherungen.']
  }
];
export const APP_VERSION = CHANGELOG[0].v;
