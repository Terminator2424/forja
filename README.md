# Forja

**ES** | App de gimnasio para Android: rutinas, series, descansos con vibración, registro de peso y repeticiones, y progreso de fuerza. En español e inglés, modo claro y oscuro.

**EN** | Android gym tracker: routines, sets, rest timers with vibration, weight and rep logging, and strength progress. Spanish and English, light and dark mode.

## APK
Releases, o el artefacto `forja-apk` en Actions. / Releases, or the `forja-apk` artifact in Actions.

## Desarrollo / Development
`npm ci` y `npx cap sync android`. La web está en `www/`. / The web app lives in `www/`.

La clave en `android/keystore` es solo de prueba. / The bundled keystore is for debug builds only.

## Funciones / Features
- Zona del gym: el tiempo arranca al llegar y se cancela si sales antes de 1 minuto / Gym geofence with 1-minute confirmation
- Control de musica y playlist / Music controls and playlist link
- Preentreno, mensualidad y copia de seguridad / Pre-workout tracking, membership reminder, backup

La ubicacion se guarda solo en el celular. / Location stays on your phone.

Ejercicios / Exercise data: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).
