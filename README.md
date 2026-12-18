# Pulidor de prompts

**English summary.** Prompt Polisher turns a rough idea, written in a hurry in Spanish, into a clear prompt (goal, context, tasks, constraints, expected result, format) ready to paste into ChatGPT or Claude.
It calls an open model through Nebius Token Factory (OpenAI-compatible API) from a single Vercel serverless function; no accounts, no build step.
Every answer shows the model name and the response time. Built for the Merry Shipmas hackathon (Open Build + Nebius Power-Up).

MODEL_ID: Qwen/Qwen3-30B-A3B-Instruct-2507

## Qué es y para quién

Escribes una idea a la carrera, con faltas o sin detalle, y la herramienta te devuelve un prompt claro para pegar en ChatGPT o Claude, con estas secciones: objetivo, contexto, tareas, restricciones, resultado esperado y formato de la respuesta. Es para cualquier persona que usa asistentes de IA y quiere mejores respuestas sin aprender a escribir prompts. No pide cuenta ni guarda historial.

## Cómo usa Nebius Token Factory

- Base URL: `https://api.tokenfactory.nebius.com/v1`
- Endpoint: `chat/completions` (formato compatible con OpenAI), con `fetch` nativo y sin SDK.
- El modelo sale de la variable de entorno `NEBIUS_MODEL` (no hay valor por defecto) y la interfaz muestra, en cada respuesta, el nombre del modelo y la latencia.
- Todo el código de la llamada está en [`api/pulir.js`](api/pulir.js). La clave (`NEBIUS_API_KEY`) vive solo en variables de entorno; nunca en el repo ni en el navegador.

## Límites y tope de gasto

El gasto está pensado para no pasar de USD 2:

- 10 peticiones por hora por IP y 500 por día en total.
- Entrada de 1 a 2000 caracteres y máximo 700 tokens de salida.
- Interruptor de emergencia: `PULIDOR_APAGADO=1` apaga el servicio sin llamar a la API.

Los contadores viven en memoria de cada instancia, así que no son una barrera dura. El cálculo del peor caso y las medidas complementarias (límite de gasto en la consola de Nebius, revisión diaria del consumo) están en [`docs/tope-de-gasto.md`](docs/tope-de-gasto.md).

## Correr localmente

Requiere Node 20 o más reciente.

```bash
npm test                      # pruebas con fetch simulado, sin clave real
cp .env.example .env.local    # llena NEBIUS_API_KEY y NEBIUS_MODEL
vercel dev                    # sirve la página y la función en local
```

## Despliegue en Vercel

1. Importa el repo en Vercel (proyecto sin build, los archivos de la raíz se sirven tal cual).
2. En Settings > Environment Variables define:
   - `NEBIUS_API_KEY`: tu clave de Token Factory.
   - `NEBIUS_MODEL`: ID exacto del modelo abierto a usar.
   - `PULIDOR_APAGADO`: déjala vacía; pon `1` para apagar el servicio.
3. Despliega. `vercel.json` ya fija `maxDuration` en 30 s para la función.

## Licencia

MIT. Ver [`LICENSE`](LICENSE).
