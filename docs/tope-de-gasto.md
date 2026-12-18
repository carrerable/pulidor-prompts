# Tope de gasto (máximo USD 2)

## Límites en el código (`api/pulir.js`)
- **Por IP:** 10 peticiones por hora (primer valor de `x-forwarded-for`). La 11.ª recibe 429.
- **Global:** 500 peticiones por día UTC. La 501.ª recibe 429 hasta el siguiente día UTC.
- **Por petición:** entrada de 1 a 2000 caracteres y `max_tokens` 700 en la salida.
- **Interruptor:** `PULIDOR_APAGADO=1` en Vercel responde 503 «Volvemos pronto» sin llamar a la API.

Solo cuentan las peticiones válidas que pasan los límites (las que de verdad llaman a Nebius).

## Cálculo del peor caso
- Tokens por petición: ~450 del prompt de sistema + ~100–200 de entrada típica (2000 caracteres, el máximo, rondan 500–600) + hasta 700 de salida ≈ **~1,500 tokens** (con entrada al máximo, ~1,800).
- 500 peticiones/día × 2 días × ~1,500 tokens = **1.5 M tokens**.
- Precio por millón de tokens: **a confirmar en la consola de Nebius** para el modelo elegido en `NEBIUS_MODEL` (el catálogo no se pudo leer por fuera, ver `docs/investigacion.md`).
- Con un modelo chico (menos de USD 1 por millón, sumando entrada y salida), 1.5 M tokens cuestan menos de **USD 1.50**, bajo el tope de USD 2.
- Si el modelo elegido cuesta más de ~USD 1.30 por millón, bajar `LIMITE_GLOBAL_DIA` en `api/pulir.js` o elegir otro modelo.

## Por qué no basta el contador en memoria
El contador vive en la memoria de cada instancia de Vercel: se reinicia cuando la instancia se recicla (arranque en frío, nuevo despliegue) y cada instancia paralela lleva su propia cuenta. En un pico de tráfico el total real puede pasar de 500/día. Por eso además:

1. **Límite de gasto en la consola de Nebius** (si la cuenta lo permite): ponerlo en USD 2. Es la única barrera dura.
2. **Interruptor `PULIDOR_APAGADO=1`**: si el consumo en la consola sube rápido, poner la variable en Vercel y volver a desplegar; corta sin tocar código.
3. Revisar el consumo en la consola de Nebius al menos una vez al día durante el hackatón.
