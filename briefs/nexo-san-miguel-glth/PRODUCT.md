# BNI Nexo San Miguel · Venta de boletos (sample)

<!-- impeccable:product-schema 1 -->

## Platform

web (sample estático en samples/nexo-san-miguel-glth/)

## Register

brand (landing de evento) + product (compra, pago, boleto)

## Users

- **Asistentes:** miembros de BNI (Nexo San Miguel y otros capítulos) y sus invitados, empresarios de San Miguel de Allende. Llegan por un link de WhatsApp y abren el sitio en el celular, casi siempre de día, entre pendientes. Quieren entender el evento y comprar uno o varios boletos en pocos minutos.
- **Quien lo revisa:** Oliverio (capítulo Nexo San Miguel) y Gaby. El sample debe poder recorrerse de punta a punta sin explicación.

## Product Purpose

Mostrar el flujo completo de venta: landing, compra, pago, boleto con QR y correo. Base funcional: el sitio de Networking Night (repo DraftStudiomx/networking_night). Si lo aprueban, se hace real con Stripe (tarjeta + OXXO), Supabase y Resend como en Networking Night.

## Sample rules

- Pago simulado con datos de prueba; no hay proveedor de pago ni llaves.
- El correo se muestra como vista previa; no se envía.
- El QR se genera en la página con datos ficticios del boleto.
- Todo lo que no sabemos (nombre del evento, fecha, hora, lugar, precio, qué incluye, programa, políticas, contacto) va como marcador amarillo visible. El precio usa un valor de ejemplo marcado para que el total funcione.
- Los nombres de ejemplo (comprador, asistentes) son ficticios.

## Design direction (decidida 12 dic 2026; Sergio pidió armarlo con la dirección propuesta)

- **Escena:** un empresario abre el link de WhatsApp en el celular, en la calle o en su negocio, con luz de día. Tema claro; el rojo BNI carga la portada.
- **Estrategia de color:** Committed. Rojo BNI (#C8102E) como superficie de la portada y de la banda final; resto en blanco con un tinte mínimo hacia el rojo, tinta casi negra.
- **Voz:** sólida, local, de trato directo. Tipografía de letrero pintado (Young Serif) para títulos, Figtree para texto e interfaz.
- **Imagen principal:** el boleto mismo (con QR). No hay fotos del evento ni del lugar; cuando las haya, una foto de San Miguel o del salón entra en la portada.
- **Marca:** wordmark BNI rojo con el nombre del capítulo en gris debajo, como en los logos oficiales de capítulo.
- **Anti-objetivos:** plantilla genérica de eventos, estética de papel picado o artesanía de souvenir, verse como "un evento corporativo más".

## Flow (igual que Networking Night)

landing → comprar (1 a 10 boletos, comprador: nombre, correo, WhatsApp, miembro BNI sí/no + capítulo, "yo voy" y nombre de cada asistente, aviso de privacidad) → pago (tarjeta u OXXO) → confirmación → correo con boletos → "Mis boletos" (ver, cambiar nombre) → boleto individual con QR.
