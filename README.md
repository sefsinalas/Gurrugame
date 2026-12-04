# Gurrugame: El umbral de ceniza

Prototipo web para celular de un RPG narrativo con cartas. Se juega en tres mazmorras: eliges un camino, peleas con cartas y llegas al Rey de ceniza.

## Jugar localmente

Sirve la carpeta con cualquier servidor estático, por ejemplo `python3 -m http.server 8000`, y abre `http://localhost:8000`. No hay instalación ni build. Netlify puede publicar la raíz del repositorio sin comando de build.

## Lo que incluye esta versión

- Tres niveles, dos decisiones por nivel y un jefe final.
- Combate por turnos con cartas, energía, defensa, curación y cartas que se ganan por las decisiones.
- Personajes animados y narración en español con la voz disponible en el navegador. El botón de la esquina superior derecha activa o silencia las voces.
- Diseño para pantallas de celular. Todo funciona sin cuenta, servidor ni clave de API.

Los retratos son provisionales. Cuando lleguen las fotos, podrán ocupar los retratos del héroe, NPC y jefes; no hay imágenes personales en el repositorio todavía. Las voces actuales son sintéticas del dispositivo, no imitaciones de personas.

El proyecto incluye `ohmygame.json` para abrirlo en [OhMyGame](https://github.com/WhiteTowerAI/ohmygame), editarlo en su estudio y probarlo allí.
