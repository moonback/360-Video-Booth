# 🗺️ Roadmap de Production (Contexte Concurrentiel)

Pour rivaliser avec les plus grands acteurs du marché des logiciels 360 (Touchpix, Snappic, LumaBooth, dslrBooth) et offrir une solution complète exploitable professionnellement, voici la liste exhaustive des fonctionnalités manquantes à implémenter.

## Phase 1 : Traitement Vidéo & Effets (Le cœur de l'expérience 360)
Sur une borne 360, la vidéo brute n'est jamais donnée telle quelle. Elle doit être transformée.

- [ ] **Boomerang / Ping-Pong Effect** : Jouer la vidéo en avant puis en arrière de façon fluide.
- [ ] **Slow Motion (Rampes de vitesse)** : Accélérer au début, ralentir au milieu de la rotation (slow-mo), ré-accélérer à la fin.
- [ ] **Overlays (Filtres & Calques)** : 
  - Possibilité pour l'admin d'ajouter un calque transparent (PNG/SVG) par-dessus la vidéo (logo de la marque, cadre de l'événement).
  - Ajout d'animations (Confettis, FX) par-dessus (MP4 avec couche alpha).
- [ ] **Bandes Son (Audio)** : Ajout automatique d'un fond musical (fichier MP3) choisi par l'admin sur la vidéo finale (en remplaçant le son ambiant).
- [ ] **Colorimétrie & LUTs** : Application de filtres globaux (Beauté, Noir & Blanc, Sépia, Vintage).
*(Note Technique : Ces effets devront utiliser l'API WebCodecs ou FFmpeg.wasm pour un traitement 100% hors-ligne dans le navigateur).*

## Phase 2 : Workflow Cloud & Sharing Station (Borne de Partage)
Pour réduire l'attente sur la plateforme de capture, le flux doit souvent être séparé en deux iPad.

- [ ] **Véritable Intégration Supabase / Cloud** : Stockage distant des gros fichiers (Supabase Storage) avec synchronisation en tâche de fond (Service Worker) dès récupération de la connexion.
- [ ] **Mode Sharing Station (Mode Esclave)** : Possibilité d'ouvrir l'application sur une 2ème tablette avec une vue restreinte "Galerie" qui affiche instantanément les vidéos en provenance de la borne principale pour réduire les files d'attentes.
- [ ] **Sauvegarde Différée intelligente** : En cas de crash réseau, le système de retry doit être invisible et robuste en tâche de fond.

## Phase 3 : Options de Partage Avancées (Acquisition Client)
Les événements pro utilisent la borne pour récolter de la donnée (RGPD).

- [ ] **Envoi par E-mail** : Intégration avec Sendgrid/Resend (nécessite connexion internet). Formulaire de saisie d'email pour l'invité.
- [ ] **Envoi par SMS / WhatsApp** : Intégration Twilio.
- [ ] **Airdrop Direct** : Bouton de partage natif (Web Share API) permettant l'Airdrop si la borne est un iPad.
- [ ] **Formulaires RGPD & Opt-in** : Case à cocher personnalisable ("J'accepte de recevoir des offres...") indispensable pour le marché B2B.

## Phase 4 : Attract Screen & Personnalisation Poussée
Quand la borne n'est pas utilisée, elle doit attirer le public.

- [ ] **Attract Mode (Mode Veille)** : Si l'écran n'est pas touché pendant 2 minutes, lancer une vidéo de démonstration ou un diaporama plein écran incitant à participer.
- [ ] **Full White-Labeling (Marque Blanche)** : 
  - Admin builder pour l'interface : changer la police d'écriture, l'image de fond du mode "Accueil", les formes de boutons.
  - Page de téléchargement de la vidéo (hébergée en ligne via le QR) aux couleurs de l'événement, sans la marque de l'application 360.
- [ ] **Microsite Hébergé** : Le QR code ne pointe pas juste vers un fichier MP4, mais vers une mini-page web avec le logo du client, un bouton de téléchargement et les liens vers ses réseaux sociaux.

## Phase 5 : Caméra & Acquisition Professionnelle

- [ ] **Contrôles Caméra Avancés (API ImageCapture)** : Forcer les ISO, le focus manuel, la vitesse d'obturation, et la température de couleur (nécessaire quand les lumières ambiantes changent).
- [ ] **Support GoPro / Appareils Photo (DSLR)** : Intégration externe. Actuellement limité à la webcam / iPad caméra, le secteur requiert souvent l'association avec une GoPro sans fil ou un Canon/Sony.
- [ ] **Stabilisation Vidéo logicielle** : Pour contrer les secousses du bras mécanique si le flux caméra natif n'est pas stable.

## Phase 6 : Monétisation, CRM & Analytics de l'Événement

- [ ] **Analyses Réelles & Exports PDF** : Pourvoir fournir un rapport au client après la soirée (Nbr de captures, estimation des vues partagées, emails collectés). 
- [ ] **Base de données CRM (CSV Export)** : Extraction de tous les emails et consentements RGPD récupérés.
- [ ] **Contrôle de Licences / Abonnements** : Si le logiciel est voué à être distribué en SaaS, intégration Stripe pour brider les exports sans licence pro.
