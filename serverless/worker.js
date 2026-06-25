// serverless/worker.js
// Cloudflare Worker - Backend para PulseBio SaaS

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Cabeceras CORS para permitir que tu frontend de Vercel se comunique con Cloudflare
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // 1. GET /api/profile/:username - Obtener datos del perfil
    if (request.method === 'GET' && url.pathname.startsWith('/api/profile/')) {
      const username = url.pathname.split('/').pop();
      try {
        const { results: userResults } = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).all();
        if (userResults.length === 0) {
          return new Response(JSON.stringify({ error: 'User not found' }), { status: 404, headers: corsHeaders });
        }
        
        const user = userResults[0];
        const { results: linkResults } = await env.DB.prepare('SELECT * FROM links WHERE user_id = ? ORDER BY position ASC').bind(user.id).all();
        
        // Registrar visita de forma asíncrona (no bloquea la respuesta al usuario)
        ctx.waitUntil(
          env.DB.prepare('INSERT INTO page_views (id, user_id, referer) VALUES (?, ?, ?)')
            .bind(crypto.randomUUID(), user.id, request.headers.get('Referer') || 'direct').run()
        );

        return new Response(JSON.stringify({ profile: user, links: linkResults }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // 2. POST /api/profile/:username - Guardar/Actualizar perfil y enlaces
    if (request.method === 'POST' && url.pathname.startsWith('/api/profile/')) {
      const username = url.pathname.split('/').pop();
      try {
        const body = await request.json();
        const { profile, links } = body;

        // Verificar si el usuario ya existe
        let { results: userResults } = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).all();
        let userId;

        if (userResults.length === 0) {
          // Crear nuevo usuario si no existe
          userId = crypto.randomUUID();
          await env.DB.prepare(
            'INSERT INTO users (id, username, title, bio, theme, is_pro) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(userId, username, profile.title, profile.bio, profile.theme, profile.isPro ? 1 : 0).run();
        } else {
          // Actualizar usuario existente
          userId = userResults[0].id;
          await env.DB.prepare(
            'UPDATE users SET title = ?, bio = ?, theme = ?, is_pro = ? WHERE id = ?'
          ).bind(profile.title, profile.bio, profile.theme, profile.isPro ? 1 : 0, userId).run();
        }

        // Limpiar enlaces antiguos de este usuario
        await env.DB.prepare('DELETE FROM links WHERE user_id = ?').bind(userId).run();
        
        // Insertar los nuevos enlaces
        for (let i = 0; i < links.length; i++) {
          const link = links[i];
          await env.DB.prepare(
            'INSERT INTO links (id, user_id, title, url, animation, position) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(crypto.randomUUID(), userId, link.title, link.url, link.animation, i).run();
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // 3. POST /api/checkout/create-session - Crear sesión de pago en Stripe
    if (request.method === 'POST' && url.pathname === '/api/checkout/create-session') {
      try {
        const body = await request.json();
        const username = body.username;

        const { results: userResults } = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).all();
        if (userResults.length === 0) throw new Error('User not found');
        const user = userResults[0];

        const stripeSession = await createStripeSession(env.STRIPE_SECRET_KEY, user.id, username, request.headers.get('Origin'));

        return new Response(JSON.stringify({ sessionId: stripeSession.id, url: stripeSession.url }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // 4. POST /api/webhook/stripe - Webhook para procesar el pago automático
    if (request.method === 'POST' && url.pathname === '/api/webhook/stripe') {
      try {
        const payload = await request.text();
        const event = JSON.parse(payload);

        // Cuando el pago en Stripe sea completado con éxito, activamos la cuenta PRO automáticamente
        if (event.type === 'checkout.session.completed') {
          const session = event.data.object;
          const userId = session.client_reference_id; // Este ID lo enviamos en createStripeSession
          
          await env.DB.prepare('UPDATE users SET is_pro = TRUE WHERE id = ?').bind(userId).run();
          console.log(`Usuario ${userId} actualizado a PRO con éxito.`);
        }

        return new Response(JSON.stringify({ received: true }), { headers: corsHeaders });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 400, headers: corsHeaders });
      }
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  }
};

// Función para interactuar con la API de Stripe
async function createStripeSession(secretKey, userId, username, origin) {
  const data = new URLSearchParams();
  data.append('payment_method_types[0]', 'card');
  data.append('mode', 'subscription');
  data.append('line_items[0][price]', 'price_XXXXXX'); // <-- Aquí pondrás tu ID de precio de Stripe Pro
  data.append('line_items[0][quantity]', '1');
  data.append('client_reference_id', userId);
  data.append('success_url', `${origin}/dashboard?upgrade=success`);
  data.append('cancel_url', `${origin}/dashboard?upgrade=cancelled`);

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: data.toString()
  });
  
  if (!res.ok) throw new Error('Error al conectar con Stripe');
  return res.json();
}
