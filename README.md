# HollowNet
Disseny Web · Pràctica 2

Quant de temps dediquem a mirar una imatge abans de passar a la següent? HollowNet condensa la insistència que exigeix Hollow Knight en tres reptes breus. La puntuació premia la pressa i el final convida a qüestionar-la.

## Com s’hi juga
Obre [HollowNet](https://juliamrtnz.github.io/HollowNet/) amb un navegador modern. Toca les Cruïlles Oblidades o prem Nova partida. Troba les sis parelles, guanya el tres en ratlla al Sender Verd i busca cinc diferències al Niu Profund. Cada victòria il·lumina una galeria. Després del tercer repte, prem Veure el final. Amplia el mapa permet desplaçar-se pel dibuix. Pots fer servir el tabulador i Retorn, aturar els efectes i marcar les diferències pel nom.

## Desenvolupament
Des de l’arrel del repositori, amb Node.js 22.12 o posterior, executa npm ci i després npm run dev. Obre l’adreça que apareix al terminal. Per generar dist, executa npm run build.

main.js configura Vue Router i la persistència. App.vue coordina el mapa, el temps, les pantalles i la puntuació. Juego.vue controla els tres reptes i Ficha.vue dibuixa les màscares. zonas.json conté el relat, les regles i la geometria de les zones. style.css complementa Bootstrap Grid.

Cada intent acabat suma temps. Només se suma la millor puntuació de cada zona. La clau local reino-v1 conserva la compatibilitat amb la versió anterior. Les partides de diferents navegadors o dominis són independents. La persistència dels fitxers locals depèn del navegador. Reinicia el progrés permet esborrar la partida amb confirmació.

## Fonts i privacitat
El temps de Lleida es consulta cada quinze minuts a https://open-meteo.com/ (CC BY 4.0). No se sol·licita la ubicació del jugador. Sense connexió, apareixen cuques de llum.
Referent artístic i personatges de Hollow Knight, de Team Cherry. El mapa, les cartes i el banc són adaptacions amb IA de referències aportades per l’equip. Les màscares són traçats SVG adaptats dels dibuixos aportats. Abans de publicar, comproveu les llicències i els crèdits de les imatges.

## Publicació
GitHub Pages utilitza la carpeta docs de main. Després de cada canvi, executeu npm run build i actualitzeu docs amb el contingut de dist conservant .nojekyll.

Firebase Hosting publica dist amb firebase.json. Amb una sessió autoritzada de Firebase, executeu npx firebase-tools deploy --only hosting --project ID_REAL. Substituïu ID_REAL per l’identificador del projecte.

## Moviment i tipografia
useMotion.js coordina les entrades de pantalla, la il·luminació de les zones i la lectura final amb GSAP. Atura els efectes o activa la reducció de moviment del dispositiu per ometre les transicions. La font Cinzel es carrega localment amb Fontsource. Vegeu Cinzel-LICENSE.txt.

## So
Sota les arrels és una peça original de setze compassos creada amb Web Audio. useSound.js genera la música i els sons dels botons. El primer gest activa el so. Música i Sons es poden silenciar per separat i les preferències es desen al navegador.

## Accessibilitat
El botó Accessibilitat obre les preferències de lletra gran, contrast alt, reducció del moviment i joc sense penalització de temps. La clau hn-access les conserva en aquest navegador. La preferència de moviment reduït del sistema atura les animacions en iniciar la web. Música i sons tenen controls propis. El tabulador permet arribar a la configuració abans que comenci la música.

- Prem Tab per mostrar Salta al contingut. Retorn o espai activen els botons. Esc tanca els diàlegs.
- Al mapa, els tres botons indiquen l’estat de cada zona. Després d’ampliar el mapa, mou-lo amb les fletxes.
- A les cartes i al tres en ratlla pots fer servir les fletxes o Tab. Les cartes aparellades tenen una marca i els resultats s’anuncien en una regió d’estat.
- Juga al teu ritme manté les cartes diferents de cara fins que en tries una altra. El temps continua disponible per a la reflexió final i no resta punts en aquest mode.
- Al Niu Profund, obre Compara les escenes amb text. Cada botó descriu el mateix detall a les dues imatges. Tria els que canvien.
