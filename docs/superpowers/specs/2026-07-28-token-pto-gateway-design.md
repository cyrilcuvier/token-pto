# Token PTO Gateway — Design

Date: 2026-07-28
Status: Approved by user, ready for implementation planning

## Contexte

`token-pto` (dans `github/token-pto/`) est un site satirique statique existant,
volontairement sans backend, sans champ de clé API, sans stockage. Ce nouveau
projet, `token-pto-gateway/`, est **séparé** : il ajoute la blague de « l'API
Gateway for Out of Office Token », avec un vrai formulaire de saisie de clé
API (fake), une animation de « token redemption », et un clin d'œil Bitcoin.
Il ne touche pas au projet `token-pto` existant et n'en dépend pas.

Contrainte non négociable, héritée de l'esprit du projet parent : **aucune
donnée saisie par l'utilisateur n'est jamais stockée, journalisée, ou
transmise sur le réseau**, quel que soit le champ (clé API IA, clé privée
Bitcoin, passphrase). Tout est un théâtre visuel côté navigateur.

## Architecture

- Projet neuf, dossier `token-pto-gateway/` en sibling de `deploy/` et
  `github/` dans le dossier racine `TOKEN PTO`.
- Frontend statique pur : HTML/CSS/JS vanilla, **zéro dépendance npm, zéro
  build step**. Pas de React, pas de bundler.
- Un seul conteneur : image de base `registry.suse.com/bci/bci-micro` (ou
  `bci-minimal` selon disponibilité de nginx) + nginx, qui sert uniquement
  des fichiers statiques en lecture seule.
- Aucun backend applicatif. Aucune route API. Aucune base de données. Aucun
  appel réseau sortant initié par le JavaScript (`connect-src 'none'` dans la
  CSP le garantit au niveau navigateur, pas seulement au niveau du code).

### Structure de fichiers cible

```text
token-pto-gateway/
  Dockerfile
  nginx.conf
  README.md
  LICENSE
  SECURITY.md
  src/
    index.html
    styles.css
    app.js
    assets/
      ai-logos/
        chatgpt.svg
        claude.svg
        gemini.svg
      deckchair-logo.svg (réutilisé/adapté du projet token-pto)
```

## Flux utilisateur (UX)

Page unique, flux linéaire en 4 étapes :

1. **Formulaire de saisie**
   - 3 lignes IA : ChatGPT, Claude, Gemini. Chaque ligne a un logo, un input
     `type="password"` avec placeholder réaliste (ex: `sk-...`), et un toggle
     show/hide.
   - Deux champs date (départ / retour de vacances).
   - Un compteur en direct affiche un nombre de « jours OOO » calculé côté
     client à partir des deux dates (pas de validation stricte de format de
     clé — inutile de faire semblant d'appeler un vrai endpoint).

2. **Bouton "I'M OUT OF THE OFFICE"**
   - Seul CTA actif de l'étape 1. Désactivé tant qu'au moins une clé et les
     deux dates ne sont pas renseignées. Validation de présence uniquement,
     jamais de vérification de format réel de clé.

3. **Animation de token redemption**
   - Le logo transat (repris/adapté du projet `token-pto`) se déploie au
     centre de l'écran.
   - Pour chaque ligne IA remplie, une scène visuelle apparaît : les tokens
     de cette IA « construisent un château de sable » ou « remplissent une
     valise », en CSS/SVG animé (keyframes + `requestAnimationFrame` léger,
     pas de canvas lourd, pas de librairie d'animation externe).
   - Le nombre de jours OOO saisi module la quantité de tokens visuels
     animés (plus de jours → plus de tokens qui volent vers la scène).

4. **Écran de résultat**
   - Carte façon « boarding pass » récapitulant les tokens « rachetés ».
   - Section Bitcoin : carte grisée/verrouillée qui ne devient cliquable
     qu'après la fin de l'étape 3 (miroir du comportement déjà présent sur
     `token-pto`). Demande une « clé privée » et une « passphrase de
     récupération » pour « récupérer votre argent ».
   - À la soumission de ce formulaire Bitcoin : petite animation de
     « conversion » cosmétique, puis les champs sont vidés immédiatement.

### Règle de traitement des données (toutes les clés/passphrases)

- Lues uniquement à l'intérieur du handler du bouton qui déclenche l'étape
  correspondante (aucune lecture anticipée, aucun state global).
- Utilisées uniquement pour dériver des paramètres visuels (ex: longueur de
  la chaîne → nombre de tokens animés), jamais affichées en clair dans le
  DOM au-delà du champ de saisie lui-même.
- Jamais assignées à une variable de portée module ou à un objet persistant
  (`window.*`, closures longue durée).
- Jamais écrites dans `localStorage`, `sessionStorage`, un cookie, ou
  `console.log`/`console.*`.
- Jamais incluses dans une URL, un `fetch`, un `XMLHttpRequest`, un
  `WebSocket`, un `<form action="...">`, ou tout autre mécanisme réseau — il
  ne doit exister **aucun** appel réseau sortant dans tout le code JS du
  projet, point de vérification explicite lors de la revue de sécurité.
- Chaque input est réinitialisé (`value = ''`) juste après lecture dans le
  handler.

## Design visuel

Thème « IA tokenomic cloud-native » : fond sombre en dégradé (noir/violet
profond vers bleu cyan), cartes en glassmorphism (fond translucide, léger
flou), typographie monospace/geometric sans-serif pour un rendu « terminal
futuriste ». Badges holographiques au jargon volontairement creux
(« Vector-native », « Zero-shot redemption », « RAG-secured payout »). Glow
néon discret sur les CTA. Particules de fond en CSS pur (pas de librairie).
Ton cohérent avec token-pto : sérieux dans la forme, absurde dans le fond.

## Sécurité & conteneur

- CSP stricte dans les headers nginx :
  `default-src 'self'; connect-src 'none'; script-src 'self'; style-src
  'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`.
- Headers additionnels : `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`,
  `Permissions-Policy` restrictive (camera, microphone, geolocation, usb,
  payment tous désactivés) — même famille que le `.htaccess` de token-pto.
- nginx configuré pour ne pas journaliser les query strings et à défaut
  désactiver l'access log applicatif (aucune donnée sensible ne devrait de
  toute façon jamais y transiter en GET, mais on ferme la porte par
  défense en profondeur).
- Conteneur : utilisateur non-root, filesystem racine en lecture seule
  possible via `docker run --read-only`, pas de volumes en écriture, pas de
  variables d'environnement sensibles, pas de secrets.
- Dockerfile : `FROM registry.suse.com/bci/bci-micro` (ou base BCI
  équivalente disposant de nginx), multi-stage si utile pour ne garder que
  les binaires nginx + fichiers statiques dans l'image finale, sans
  gestionnaire de paquets résiduel si possible.
- Plusieurs passes de revue de sécurité sur le code (skill `security-review`)
  après implémentation, avant de considérer le travail terminé. Point de
  vérification explicite : grep sur `fetch(`, `XMLHttpRequest`, `WebSocket`,
  `localStorage`, `sessionStorage`, `document.cookie`, `console.log` dans
  tout `src/*.js` — doit renvoyer zéro résultat pertinent lié aux données
  utilisateur.

## Mentions légales

Section dédiée accessible depuis un lien en pied de page, texte lisible (pas
en petit gris illisible), qui explique clairement :

- ceci est un projet humoristique/satirique ;
- aucune clé API réelle n'est envoyée nulle part ni stockée ;
- aucun token IA n'est réellement échangé ou racheté ;
- ceci n'est pas un service financier et ne constitue pas un conseil
  financier ;
- il ne faut jamais saisir de vraie clé privée Bitcoin ou passphrase de
  récupération sur un site quel qu'il soit, y compris celui-ci ;
- seul l'utilisateur est responsable de l'usage qu'il fait de cette page.

Ton identique au disclaimer déjà présent sur `token-pto`.

## Hors périmètre (YAGNI)

- Pas de tests automatisés lourds (le projet est un fichier HTML/CSS/JS
  statique sans logique métier réelle à tester unitairement) — une
  vérification manuelle du flux + les greps de sécurité suffisent.
- Pas de CI/CD, pas de GitHub Actions (cohérent avec le choix déjà fait sur
  token-pto).
- Pas de multi-langue, pas de mode clair/sombre bascule (thème sombre fixe).
- Pas de vrais logos IA sous licence à récupérer en ligne — réutiliser/
  adapter les SVG déjà présents localement dans `github/token-pto/public/ai-logos/`.
