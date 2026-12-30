# El narrador de los Archivos Secretos: Dr. Aris V. Torres

Ficha fija de la voz. **Todos los audios se hacen con esta ficha**, para que el doctor suene siempre igual.
Aprobada por Guillermo el 2 dic 2026.

## La voz
- Hombre de 55-60 años, grave, algo rasposa: alguien que ha pasado muchas noches en vela con estos casos.
- **Acento: el que tiene la voz elegida (Juan)**, difícil de ubicar, entre italiano y latinoamericano. A Guillermo le gusta y forma parte del personaje (2 dic): no forzarlo a castellano. Encaja con su historia (2 dic, Guillermo): italiano, ha recorrido medio mundo buscando misterios y vive escondido en algún lugar de Latinoamérica (¿un pueblito de México?, ¿Perú?); solo se comunica por email una vez por semana.
- Voz **inventada** para el personaje: no imita a ningún locutor, actor ni presentador real.

## El tono
- Cercano y misterioso, como quien te cuenta un secreto a las tres de la mañana. Ni locutor de documental ni voz de peli de terror.
- Serio, con un punto de ironía cuando habla de los escépticos.
- No grita nunca. Cuando algo da miedo, **baja** la voz.

## Ritmo y pausas
- Lento: unas 130 palabras por minuto.
- Pausas largas (marcadas con «…» en el guion) antes de lo que impresiona.
- Fechas, horas y cifras siempre escritas en palabras en el guion.

## Pronunciación
| Palabra | Cómo se dice / cómo se escribe en el guion |
|---|---|
| OVNI | «ovni» (palabra), nunca deletreado |
| Roswell | «Róswel» |
| Rendlesham | «Réndelsham» |
| Phoenix | «Fínix» |
| Nimitz | «Nímits» |
| FBI | «efe be i» |
| NASA | «nasa» |
| UFO | no se usa: «ovni» |
| Varginha | «Varyíña» |
| Colares | «Colares» |
| Trollacos | «Trollacos» (ll española) |
| Aris V. Torres | «Aris uve Torres» |

## Entrada y salida (iguales en todos)
**Sintonía:** `sintonia/sintonia-archivos-secretos.mp3` (24 s, propia, hecha con `sintonia.py`, v2 del 3 dic: más grave y sin golpes, a petición de Guillermo). Viento grave + «ding» de correo suave (el doctor escribe cada 15 días) + dron muy grave en re + órgano oscuro + **el motivo silbado (theremin)**: re-la-sib-la · re-fa-mi, dos veces; la segunda acaba en do# y se queda sin resolver. Ese motivo es la marca de la serie: usarlo también en la salida y en los recortes para redes.

**Entrada** (el doctor habla encima de la sintonía; voz baja, sin prisa):
- [0 s · viento + «ding» de correo]
- [1,5 s] «Hay historias que nadie quiere contar… y lugares donde la noche dura más que en otros sitios.»
- [tras el primer motivo, ~10 s] «Me llamo Aris uve Torres. Llevo media vida persiguiendo lo que no tiene explicación… Y cada semana, desde un lugar que no puedo deciros… os mando un archivo.»
- [~18 s, cuando el motivo se queda colgado] «Apagad la luz.»
- [~20 s, sobre el dron] «Esto… es un Archivo Secreto.»
- Después: título del expediente (p. ej. «Expediente número uno. El Palacio de Linares.»).

**Salida:**
«El expediente sigue abierto. Si sabes algo… cuéntamelo en trollacos punto com. La semana que viene… recibiréis otro archivo. Si sigo aquí.» → vuelve el motivo silbado y fundido.

## Cómo se escribe un guion
1. No se lee la web tal cual: se reescribe para el oído (frases cortas, gancho al principio, nada de listas).
2. Números en palabras; nombres difíciles escritos como suenan; pausas con «…».
3. Duración: 5-8 minutos (650-1000 palabras).
4. Siempre una parte «lo que dicen los escépticos»: el doctor es crédulo pero honesto.
5. Casos con familias reales (Vallecas, Tórax): con respeto, sin detalles morbosos; dejar para el final.

## Ajustes técnicos (Higgsfield, modelo seed_audio)
- speech_rate: -15 (más lento) · pitch_rate: -2 (más grave) · formato mp3, 44100 Hz.
- **Voz elegida (2 dic 2026, Guillermo: «la 1 de largo»): preset «Juan» de Higgsfield**
  - model: `seed_audio` · voice_type: `preset` · voice_id: `6b528d43-c056-4a2f-9d82-1591a7ba13b0`
  - speech_rate: -15 · pitch_rate: -2 · format: mp3 · sample_rate: 44100
  - Prueba aprobada: job `98bb8d9b-cd31-4531-b0de-62ce887675b6` (párrafo inicial de Linares).
  - Descartada: voz creada desde el retrato de Aris (job `dbe21698-…`).
- Coste aproximado: ~2,3 créditos por 20 s → un expediente de 6-7 min ≈ 25-30 créditos. Generar por bloques (cada sección del guion, máx. ~1.200 caracteres por petición) y unir con ffmpeg.
- Música y efectos: propios, hechos por código (nada con derechos).

## Lecciones del primer audio (Linares, 3 dic)
- **Trozos de máximo ~450 caracteres.** Con trozos de ~900 la voz se traba y se come frases (pasó en Linares y hubo que repetir).
- Repasar cada trozo con faster-whisper antes de montar: si falta una frase o sale galimatías, se repite solo ese trozo.
- Montaje en el sandbox de Higgsfield (ffmpeg): sintonía entera con la entrada encima (voz desde 1,2 s), pausas de 1,2-1,4 s entre trozos, el motivo de la sintonía como separador antes de la parte de las psicofonías, cama de dron grave muy bajita y salida sobre la segunda mitad de la sintonía; loudnorm a -16 LUFS.
- Coste real de Linares: ~38 créditos (incluye repetir el trozo largo). Resultado: 7 min 50 s.

## Formato en redes (7 dic, Guillermo) — cuenta propia del doctor
- **Un vídeo de presentación** del doctor (hecho: `presentacion/`, 3 min, en primera persona).
- **Un vídeo por cada historia con el AUDIO COMPLETO** (no recortes): plantilla `video-caso/video.html` (escenas con zoom lento, rótulos de capítulo, subtítulos del guion, onda verde, grano) + al final la frase del doctor «Si quieres más datos de esta historia… entra en el enlace de mis amigos de Trollacos. Lo tienes en mi perfil» (job bf9e9db8, reutilizable en todos) y pantalla final con el enlace de la bio, «un archivo nuevo cada semana» y «escríbeme por privado».
- Render en el sandbox de Higgsfield (XL, 8 procesos de `rr.js`; ~14.000 fotogramas por 8 min) y compresión con hqdn3d + crf 25 para que no pese 100 MB.

## Vídeos por partes (15 dic)
Cada expediente completo se parte además en 4-5 vídeos de 1-2 min para Instagram/TikTok, cortando en el momento de más tensión:
- Cada parte (salvo la 1) empieza repitiendo la última frase gancho de la anterior (p. ej. «Era su hermana»).
- Píldora amarilla «PARTE N/5» abajo (bajo las ondas); la última «PARTE 5/5 · FINAL», que conserva el final con la llamada al perfil.
- Al final de las partes 1-4, cartela de 3,5 s sobre el último fotograma difuminado: «CONTINUARÁ… / PARTE N+1 / en mi perfil / Sígueme para no perdértela», con un zumbido grave.
- Linares: cortes en 0-71,2 · 62,7-171 · 168,4-236,5 · 242,6-348,3 · 348,3-fin (s del vídeo completo).
- Publicar una parte al día.

## Expediente 02 · Manises en 3 partes (30 dic)
- Guion: `guiones/02-manises-3-partes.md` (trozos en `caso02/trozos.json`). Parte 1 con la entrada completa sobre la sintonía; partes 2 y 3 abren con 9,6 s de sintonía y «Archivos Secretos. El incidente de Manises… Parte N».
- Cada parte acaba en gancho y cartela «CONTINUARÁ… PARTE N+1 · En mi perfil»; la 3 cierra con la despedida, la frase del enlace y la pantalla final de siempre. Píldora «PARTE N/3» abajo y rótulo amarillo de capítulo.
- **Portada de cada parte** (0,4 s al principio del vídeo y en JPG aparte): imagen del momento, «ARCHIVOS SECRETOS · EXPEDIENTE 02», sello «CASO REAL», píldora «PARTE N/3» y el drama de la parte.
- 10 escenas generadas en Higgsfield (seedream, 9:16, sin logos reales). Coste total ≈ 50 créditos de voz + ≈ 20 de imágenes.
- Montaje y render en el sandbox de Higgsfield (`/home/user/manises`: `mezcla.py`, `datos.py`, `video.html`, `portada.html`, `rr.js`, `hacer.sh N`). Las fuentes se bajan con `npm pack @fontsource/righteous @fontsource/vt323`.
