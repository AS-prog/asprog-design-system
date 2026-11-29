# Términos de uso de la mini app local del grill

Revisión del 29 de noviembre de 2026, pedida en la ronda de diseño del ADR [0008](../adr/0008-el-camino-se-sirve-en-local.md). No es asesoría legal: son las cláusulas que aplican, citadas de la fuente, y la lectura que hacemos de ellas.

## El caso

Andrés usa el binario oficial de Claude Code, sin modificar y con su suscripción. Claude Code levanta con su herramienta Bash un servidor en `127.0.0.1`, que enseña las preguntas en el navegador. Andrés contesta, un `wait` que Claude Code dejó en segundo plano sale con las respuestas, y la sesión sigue. El servidor no llama a ningún modelo, no ve credenciales y no reenvía peticiones a Anthropic. La página usa AI SDK UI y UI SDK como librerías de cliente.

## Anthropic (Claude Code con suscripción)

| Qué dice | Dónde | ¿Nos afecta? |
|---|---|---|
| Prohíbe acceder a los Servicios «through automated or non-human means, whether through a bot, script, or otherwise», salvo con API key o permiso expreso. | [Consumer Terms](https://www.anthropic.com/legal/consumer-terms), §3 | No. El único que habla con Anthropic es Claude Code, y cada ronda la dispara Andrés al enviar. |
| La autenticación OAuth es solo para Claude Code y Claude.ai; los terceros no pueden «route requests through Free, Pro, or Max plan credentials» ni «collect, store, or intermediate Claude.ai credentials». | [Legal and compliance de Claude Code](https://code.claude.com/docs/en/legal-and-compliance) | No. El servidor no toca credenciales. |
| Excepción expresa: nada impide «an end user from signing in to the unmodified Claude Code binary with their own Claude subscription». | Misma página | Es justo nuestro caso. |
| Prohíbe «Resell, proxy, or otherwise provide access to Claude through unauthorized means, including services that route requests through consumer subscriptions». | [Usage Policy](https://www.anthropic.com/legal/aup) | No. La página no da acceso a Claude a nadie: solo enseña lo que la sesión escribe. |
| Los límites de Pro y Max suponen «ordinary, individual usage». | Legal and compliance | Sí, como límite: un grill es uso individual e interactivo. |
| En febrero de 2026 Anthropic aclaró que usar tokens OAuth de una suscripción «in any other product, tool, or service» viola los Consumer Terms (OpenCode, OpenClaw y similares). | [The Register, 20-02-2026](https://www.theregister.com/2026/02/20/anthropic_clarifies_ban_third_party_claude_access) | No. Ahí el arnés es un tercero; aquí el arnés es Claude Code y la página es una herramienta suya. |

**Líneas rojas para el diseño:**

1. La página y el servidor nunca llaman a un modelo ni leen `~/.claude` ni ningún token.
2. Ninguna ronda se dispara sin que Andrés envíe: nada de bucles con `claude -p` que contesten solos.
3. El servidor no se ofrece a otras personas. Con `--host tailscale` solo entra Andrés, con token.
4. El paquete `ai` y sus proveedores no se instalan en el servidor.

## Google Antigravity y OpenAI Codex

| Qué dice | Dónde | ¿Nos afecta? |
|---|---|---|
| Incumple quien use el Servicio «in connection with products not provided by us» o use software de terceros para acceder (ejemplo: OpenClaw con OAuth de Antigravity). | [Antigravity Terms](https://antigravity.google/terms), §6 | Solo si un agente invoca a otro. Si `agy` levanta y escucha la página con su propia shell, es el mismo patrón que con Claude Code. |
| Respuesta en el foro de Google, de autor con rol no confirmado: envolver `agy` dentro de agentes de terceros «is not supported under consumer plans»; distingue las ejecuciones que lanza una persona. | [Foro de Google AI](https://discuss.ai.google.dev/t/consumer-plan-does-my-own-deterministic-ci-remain-permitted-if-its-test-input-is-prepared-by-another-ai/194998/2) | Confirma la línea roja 2, y añade una: Claude Code no llama a `agy -p` ni a `codex exec`, ni al revés. |
| Prohíbe «Automatically or programmatically extract data or Output». | [OpenAI Terms of Use](https://openai.com/policies/row-terms-of-use/) | No, mientras sea Codex quien escribe en la página con sus herramientas y no un script que saque salidas de ChatGPT. |

## Librerías

| Paquete | Licencia | Nota |
|---|---|---|
| `ai`, `@ai-sdk/react` | Apache-2.0 ([LICENSE](https://github.com/vercel/ai/blob/main/LICENSE)) | Sin condición de alojarse en Vercel ni de usar un proveedor. Al redistribuir se conservan la licencia y el aviso. |
| `@ui-sdk/react`, `@ui-sdk/core` | Apache-2.0 ([LICENSE](https://github.com/vercel-labs/ui/blob/main/LICENSE)) | El README dice que la beta queda sujeta al [Public Beta Agreement](https://vercel.com/docs/release-phases/public-beta-agreement) de Vercel: uso «solely for Your personal or internal business use», sin trabajos derivados, y Vercel puede terminarlo cuando quiera. |

El acuerdo de beta choca con publicar UI SDK dentro del plugin del marketplace, que redistribuye el bundle a terceros. Para uso personal de Andrés no hay choque. Es la única pieza del diseño que pide una decisión.

## Lectura

Con las cuatro líneas rojas, el diseño cae del lado permitido de los tres proveedores: un humano usa la herramienta oficial con su cuenta, y la herramienta oficial usa una página local. Lo que los términos persiguen es otra cosa: un tercero que se hace pasar por el cliente oficial, credenciales reutilizadas, o agentes que se llaman entre sí sin persona.
