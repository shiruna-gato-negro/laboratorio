# laboratorio

Prototipos del carril N de Shiruna (Shiruna · gato negro). Sitios estáticos (HTML, CSS, JS), sin login ni datos personales: todo queda en el navegador de quien los usa. Publicados en GitHub Pages.

## Prototipos

- `divisor-gastos/` — OP-003 · T3 · divide gastos en grupo y se comparte por enlace.
- `probabilidad-cartas/` — OP-006 · T2 · probabilidad hipergeométrica de ver cartas clave en la mano inicial (TCG/CCG).

## Tests

Desde la raíz del repo:

```
node --test
```

Corre todos los `tests/calc.test.cjs` de cada prototipo. Lógica pura en `calc.js`, UI en `app.js`.