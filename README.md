<p align="center"><img src="docs/logo.png" width="140" alt="Forja"></p>
<h1 align="center">Forja</h1>
<p align="center">Tu rutina, tus descansos y tu fuerza en un solo lugar.<br><em>Your routine, rest timers and strength progress in one place.</em></p>
<p align="center"><a href="../../actions/workflows/android.yml"><img src="../../actions/workflows/android.yml/badge.svg" alt="APK"></a> <a href="../../actions/workflows/codeql.yml"><img src="../../actions/workflows/codeql.yml/badge.svg" alt="CodeQL"></a> <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-orange" alt="MIT"></a></p>
<p align="center"><img src="docs/hoy.png" width="240" alt="Pantalla Hoy"> <img src="docs/ejercicio.png" width="240" alt="Detalle de ejercicio"> <img src="docs/musica.png" width="240" alt="Música"></p>

---

## Español

App de gimnasio para Android. No necesita cuenta y tus datos se quedan en tu celular.

### Funciones
- **Rutinas:** plantillas (empuje/tirón/pierna, torso/pierna, Arnold, glúteo, cuerpo completo, un músculo por día) o la tuya, de 1 a 7 días.
- **Entreno guiado:** series, cronómetro, descanso configurable, peso, repeticiones y fallo.
- **Notificación con botones:** empieza o termina series y anota `60x8` sin abrir la app.
- **887 ejercicios** en español e inglés, la mayoría con fotos de inicio y final.
- **Llegada al gym:** el tiempo arranca solo y se descarta si sales antes de 1 minuto.
- **Música:** controles, volumen con un disco giratorio y playlists guardadas con *Compartir*.
- **Progreso:** fuerza máxima estimada, historial, preentreno y aviso de mensualidad.
- **Calculadora de discos** y aviso de cuándo subir peso.
- **Widget**, resumen semanal para compartir y peso corporal.
- Modo claro y oscuro, cinco colores, kg o lb.

### Instalar
1. Descarga `forja.apk` de la sección **Releases**.
2. Ábrelo en el celular y permite instalar apps de esa fuente.
3. Acepta las notificaciones. La ubicación "todo el tiempo" solo hace falta para detectar el gym.

## English

Android gym tracker. No account needed and your data stays on your phone. Routine templates or your own, guided sets with rest timers, actionable notifications, 887 exercises, gym arrival detection, music controls and strength progress. Download `forja.apk` from **Releases**.

## Permisos / Permissions
| Permiso / Permission | Para qué / Why |
|---|---|
| Notificaciones / Notifications | Descanso, rutina en curso, mensualidad / Rest, live workout, membership |
| Ubicación / Location | Detectar tu gym (opcional) / Gym detection (optional) |
| Acceso a notificaciones / Notification access | Solo mostrar la canción (opcional) / Song title only (optional) |
| Alarmas exactas / Exact alarms | Avisar a tiempo / On-time rest alert |

## Desarrollo / Development
```bash
npm ci
npm test
npx cap sync android
cd android && ./gradlew assembleDebug   # JDK 21 + Android SDK
```
| Carpeta / Folder | Contenido / Contents |
|---|---|
| `www/` | Interfaz (HTML, CSS, JavaScript) / UI |
| `android/app/src/main/java` | Ubicación, música y notificación / Location, music, notification |
| `.github/workflows` | APK, releases y CodeQL |

La clave en `android/keystore` es solo para compilaciones de prueba. / The bundled keystore is for debug builds only.

## Créditos / Credits
Datos y fotos de ejercicios / Exercise data and photos: [free-exercise-db](https://github.com/yuhonas/free-exercise-db), published as public domain.

[MIT](LICENSE) · [Contribuir / Contributing](CONTRIBUTING.md) · [Cambios / Changelog](CHANGELOG.md) · [Seguridad / Security](SECURITY.md)

## Créditos / Credits

Tipografías Anton y Source Sans 3 (SIL Open Font License, ver `www/fonts/`). Fotos de ejercicios de free-exercise-db (dominio público).
