# La ronda

`round` lee este JSON por la entrada estándar:

```json
{
  "title": "Cómo se lee la zona norte",
  "intro": "La ronda 1 cerró el sensor. Quedan dos decisiones que no dependen una de otra.",
  "snapshot": { "mermaid": "flowchart LR\n  s[Sensor]:::done --> l[Lote]:::open" },
  "questions": [
    {
      "id": "Q1",
      "title": "¿La zona norte se riega por lotes?",
      "body": "Son ocho sensores y el bus tarda 40 ms en cada uno.",
      "recommendation": "Sí: un lote cada diez minutos.",
      "diagram": "flowchart LR\n  a[Ocho sensores] --> b[Un lote]"
    }
  ]
}
```

Solo son obligatorios `questions` y, en cada una, `id` (sin espacios) y `title`. `snapshot` es la instantánea de la idea; en sus nodos, las clases `done`, `open`, `next` y `new` pintan el estado. Repetir la misma ronda con el mismo número no la duplica.

## Lo que devuelve `wait`

```json
{ "round": 1, "answers": [{ "id": "Q1", "accepted": false, "clarification": "Solo de noche", "wantsDiagram": false }], "direction": "" }
```

```json
{ "round": 1, "request": { "question": "Q1", "intent": "diagram" } }
```

## El Markdown exportado

El formato del ADR 0005: `## Ronda n · título`, `### Qn · título`, la recomendación tras «➡️», casillas, bloques `mermaid` y los callouts `[!note]` (aclaración) y `[!tip]` (dirección). Lo no contestado lleva `_Sin responder._`. Una línea de texto libre que imite una de esas marcas sale con `\` delante, y al importar se quita.
