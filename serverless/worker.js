// serverless/worker.js
// Cloudflare Worker - Backend for PulseBio SaaS

import { v4 as uuidv4 } from 'uuid'; // Requires npm install uuid in the worker project

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Add CORS headers for the frontend to communicate with the backend
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // 1. GET /api/profile/:username - Fetch profile data
    if (request.method === 'GET' && url.pathname.startsWith('/api/profile/')) {
      const username = url.pathname.split('/').pop();
      try {
        // Example query to Cloudflare D1
        const { results: userResults } = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).all();
        if (userResults.length === 0) {
          return new Response(JSON.stringify({ error: 'User not found' }), { status: 404, headers: corsHeaders });
        }
        
        const user = userResults[0];
        const { results: linkResults } = await env.DB.prepare('SELECT * FROM links WHERE user_id = ? ORDER BY position ASC').bind(user.id).all();
        
        // Asynchronously track page view
        ctx.waitUntil(
          env.DB.prepare('INSERT INTO page_views (id, user_id, referer) VALUES (?, ?, ?)')
            .bind(uuidv4(), user.id, request.headers.get('Referer') || 'direct').run()
        );

        return new Response(JSON.stringify({ profile: user, links: linkResults }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // 2. POST /api/checkout/create-session - Stripe Checkout
    if (request.method === 'POST' && url.pathname === '/api/checkout/create-session') {
      try {
        const body = await request.json();
        const username = body.username;

        // Fetch user from DB
        const { results: userResults } = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).all();
        if (userResults.length === 0) throw new Error('User not found');
        const user = userResults[0];

        // Call Stripe API to create a checkout session
        const stripeSession = await createStripeSession(env.STRIPE_SECRET_KEY, user.id, username, request.headers.get('Origin'));

        return new Response(JSON.stringify({ sessionId: stripeSession.id, url: stripeSession.url }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // 3. POST /api/webhook/stripe - Automated Stripe Webhook
    if (request.method === 'POST' && url.pathname === '/api/webhook/stripe') {
      try {
        const signature = request.headers.get('stripe-signature');
        const payload = await request.text();
        
        // Note: You would use Stripe's library to construct and verify the event here.
        // const event = stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
        // For simplicity, we parse the JSON directly in this mockup:
        const event = JSON.parse(payload);

        // Automatically upgrade the user when payment succeeds
        if (event.type === 'checkout.session.completed') {
          const session = event.data.object;
          const userId = session.client_reference_id; // Passed when creating the session
          
          // Update database: Grant PRO status
          await env.DB.prepare('UPDATE users SET is_pro = TRUE WHERE id = ?').bind(userId).run();
          console.log(`User ${userId} upgraded to PRO automatically.`);
        }

        return new Response(JSON.stringify({ received: true }), { headers: corsHeaders });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 400, headers: corsHeaders });
      }
    }

    return new Response('API Route Not Found', { status: 404, headers: corsHeaders });
  }
};

// Helper function to interact with Stripe API directly via fetch
async function createStripeSession(secretKey, userId, username, origin) {
  const data = new URLSearchParams();
  data.append('payment_method_types[0]', 'card');
  data.append('mode', 'subscription');
  data.append('line_items[0][price]', 'price_XXXXXX'); // Replace with your real Stripe Price ID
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
  
  if (!res.ok) throw new Error('Stripe API error');
  return res.json();
}
