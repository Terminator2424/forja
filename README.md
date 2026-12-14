# Forja

**ES** | App de gimnasio para Android: rutinas, series, descansos con vibración, registro de peso y repeticiones, y progreso de fuerza. En español e inglés, modo claro y oscuro.

**EN** | Android gym tracker: routines, sets, rest timers with vibration, weight and rep logging, and strength progress. Spanish and English, light and dark mode.

## APK
Releases, o el artefacto `forja-apk` en Actions. / Releases, or the `forja-apk` artifact in Actions.

## Desarrollo / Development
`npm ci` y `npx cap sync android`. La web está en `www/`. / The web app lives in `www/`.

La clave en `android/keystore` es solo de prueba. / The bundled keystore is for debug builds only.

## Pendiente / Roadmap
- Detección del gimnasio por ubicación / Gym geofencing
- Control de música / Music controls
- Nombres en español para todo el catálogo / Spanish names for the full catalog

Ejercicios / Exercise data: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).
