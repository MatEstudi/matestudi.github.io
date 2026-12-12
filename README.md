# MatEstudi
Disponible en [matestudi.github.io](https://matestudi.github.io/)

## Actualizar la base de datos (Supabase)
Esta versión necesita la **sección 14** de `supabase/schema.sql` (columnas `ver` y `stash` de `progress`, el trigger `progress_guard` y la función `progress_stash`).
Pega `supabase/schema.sql` entero en el SQL Editor de Supabase y ejecútalo: se puede ejecutar varias veces sin problema.
Sin ella la app sigue funcionando, pero sin la protección contra escrituras simultáneas ni la copia al cerrar la app.
