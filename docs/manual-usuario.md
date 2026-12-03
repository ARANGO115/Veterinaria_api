# Manual de usuario — Casa Vet

- **Proyecto:** Veterinaria
- **Versión documental:** 1.0
- **Fecha:** 2 de diciembre de 2026
- **Dirigido a:** personas que registran y organizan el cuidado de sus mascotas

## 1. ¿Qué puedes hacer?

Casa Vet permite crear una cuenta, guardar los perfiles de tus mascotas,
consultar un resumen de sus cuidados y organizar citas veterinarias. Necesitas
una conexión a internet y acceso a la dirección web que te entregue el equipo
del proyecto.

> **Dirección del sitio:**
https://veterinaria-apiexample.onrender.com/

La aplicación tiene estas secciones:

- **Inicio:** presenta el servicio y permite ir al registro o al inicio de sesión.
- **Panel:** muestra el número de mascotas, las citas activas y la próxima visita.
- **Mis mascotas:** registra y muestra la información de tus animales.
- **Agenda:** permite crear citas, verlas y cancelar una cita programada.

## 2. Crear una cuenta

1. Abre la dirección web de Casa Vet.
2. Selecciona **Crear mi cuenta** o **Crea tu cuenta**.
3. Escribe tu nombre, correo electrónico y contraseña.
4. La contraseña debe tener al menos 8 caracteres.
5. Pulsa **Crear cuenta**.
6. Cuando aparezca la confirmación, inicia sesión con el correo y la contraseña
   que registraste.

Si el correo ya está registrado, usa la opción **Inicia sesión**. Si aparece un
mensaje indicando datos inválidos, revisa que el nombre tenga al menos dos
caracteres, que el correo tenga un formato válido y que la contraseña alcance
el mínimo requerido.

**Captura sugerida para la entrega:** formulario de registro, sin datos
personales visibles.

## 3. Iniciar sesión y salir

1. En la página de inicio, pulsa **Entrar** o **Ya tengo una cuenta**.
2. Ingresa el correo y la contraseña de tu cuenta.
3. Pulsa **Entrar a mi cuenta**. Si los datos son correctos, llegarás al panel
   o volverás a la sección que intentabas abrir.
4. Para cerrar la sesión, utiliza la opción de salida del menú de navegación.

La sesión se conserva entre recargas hasta que expire o se cierre. Si la
aplicación te devuelve a la pantalla de acceso, inicia sesión otra vez.

**Captura sugerida para la entrega:** pantalla de login y panel con una sesión
activa; oculta nombres, correos y cualquier otro dato identificable.

## 4. Consultar el panel

Al entrar, el panel resume la información de tu cuenta:

- número de mascotas registradas;
- cantidad de citas que no están canceladas;
- próxima visita, si tienes una cita futura;
- una vista rápida de hasta tres mascotas.

Usa **Ver mis mascotas** o **Revisar agenda** para abrir cada sección. Si todavía
no has agregado mascotas, el panel ofrece un acceso para crear la primera.

Si aparece un error de carga, comprueba tu conexión e intenta de nuevo. Si el
mensaje continúa, puede que el servicio no esté disponible temporalmente.

## 5. Registrar y consultar mascotas

1. Abre **Mis mascotas** desde el menú.
2. Pulsa **Añadir mascota**.
3. Completa el nombre y selecciona la especie. Estos campos son obligatorios.
4. Si lo deseas, agrega raza, edad en años y peso en kilogramos.
5. Pulsa **Guardar perfil**.
6. La mascota aparecerá en la lista de perfiles.

La edad y el peso son opcionales; si los agregas, deben ser números iguales o
mayores que cero. La pantalla muestra el nombre, especie, raza, edad y peso
cuando esos datos están disponibles.

**Nota:** la interfaz actual no ofrece opciones para editar o eliminar un perfil
después de guardarlo. Revisa los datos antes de guardar.

**Captura sugerida para la entrega:** formulario de mascota con datos ficticios
y la tarjeta resultante.

## 6. Agendar y consultar citas

Antes de agendar, registra al menos una mascota.

1. Abre **Tu agenda** o pulsa **Agendar una cita**.
2. Selecciona la mascota.
3. Elige una fecha futura y una hora. Si seleccionas el día de hoy, la hora
   también debe ser posterior a la hora actual.
4. Pulsa **Confirmar cita**.
5. La cita aparecerá en la agenda con su fecha, hora, mascota y estado.

La API solo acepta citas cuya fecha y hora sean futuras. Si una cita no aparece,
actualiza la sección con **Reintentar** cuando esté disponible y comprueba que
la selección de la mascota y la fecha se completaron correctamente.

### Cancelar una cita

1. En la agenda, busca la cita que quieres cancelar.
2. Pulsa **Cancelar** en esa cita.
3. Comprueba que su estado cambie a **Cancelada**.

Las citas canceladas permanecen visibles como historial y dejan de contarse
entre las citas activas. La interfaz actual no permite reprogramar una cita.

**Captura sugerida para la entrega:** formulario de nueva cita y lista con una
cita programada; usa datos de prueba.

## 7. Problemas frecuentes

| Problema | Qué puedes hacer |
|---|---|
| El registro informa que faltan datos | Revisa nombre, correo válido y contraseña de al menos 8 caracteres. |
| No puedes iniciar sesión | Comprueba el correo y contraseña. Si el problema continúa, verifica que hayas completado el registro. |
| La página vuelve al login | La sesión pudo expirar. Inicia sesión nuevamente. |
| No se cargan mascotas o citas | Comprueba la conexión e intenta reintentar. Si persiste, informa al equipo del proyecto. |
| No puedes agendar una cita | Registra una mascota primero; usa una fecha futura y una hora válida. |
| Aparece un error del servidor | Espera un momento y vuelve a intentarlo. El servicio de API o la base de datos podrían no estar disponibles. |

No envíes contraseñas, tokens ni capturas que muestren información personal al
pedir ayuda.

## 8. Privacidad y recomendaciones

- Utiliza una contraseña que no compartas con otras personas.
- Cierra la sesión al usar un equipo compartido.
- No ingreses información médica sensible en campos que no fueron diseñados
  para ese propósito.
- La aplicación no muestra fotos de mascotas, recuperación de contraseñas ni
  herramientas para administrar usuarios.
- Los datos de mascotas y citas se asocian a la cuenta autenticada; otras
  cuentas no deberían poder consultar tus registros.

## 9. Lista de comprobación para una demostración

- [ ] Abrir la URL de producción del frontend.
- [ ] Mostrar el registro y luego iniciar sesión con una cuenta de prueba.
- [ ] Mostrar el panel.
- [ ] Registrar una mascota de prueba y verla en la lista.
- [ ] Agendar una cita futura y verla en la agenda.
- [ ] Cancelar la cita y mostrar el estado actualizado.
- [ ] Ocultar correos, contraseñas y datos personales en capturas o videos.
