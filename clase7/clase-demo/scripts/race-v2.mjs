/**
 * Demo V2: 4 inscripciones en paralelo a un evento capacity 2.
 * Esperado: 2 × 201 y 2 × 400 (sin overbooking).
 *
 * Uso: con el server de clase-demo levantado en :8081
 *   node scripts/race-v2.mjs
 */
import "dotenv/config";

const BASE = `http://localhost:${process.env.PORT || 8081}`;

const users = [
  {
    first_name: "Ana",
    last_name: "Uno",
    email: `race1_${Date.now()}@test.com`,
    password: "password123",
    role: "user"
  },
  {
    first_name: "Bruno",
    last_name: "Dos",
    email: `race2_${Date.now()}@test.com`,
    password: "password123",
    role: "user"
  },
  {
    first_name: "Carla",
    last_name: "Tres",
    email: `race3_${Date.now()}@test.com`,
    password: "password123",
    role: "user"
  },
  {
    first_name: "Diego",
    last_name: "Cuatro",
    email: `race4_${Date.now()}@test.com`,
    password: "password123",
    role: "user"
  }
];

const organizer = {
  first_name: "Omar",
  last_name: "Org",
  email: `org_${Date.now()}@test.com`,
  password: "password123",
  role: "organizer"
};

async function json(res) {
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function register(user) {
  const res = await fetch(`${BASE}/api/sessions/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user)
  });
  return json(res);
}

async function login(email, password) {
  const res = await fetch(`${BASE}/api/sessions/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const result = await json(res);
  if (!result.body.token) {
    throw new Error(`Login falló para ${email}: ${JSON.stringify(result.body)}`);
  }
  return result.body.token;
}

async function main() {
  console.log(`Base URL: ${BASE}`);

  const health = await fetch(`${BASE}/api/health`);
  if (!health.ok) {
    throw new Error("Servidor no responde. Corré: npm start en clase-demo/");
  }

  await register(organizer);
  for (const u of users) {
    await register(u);
  }

  const orgToken = await login(organizer.email, organizer.password);
  const tokens = [];
  for (const u of users) {
    tokens.push(await login(u.email, u.password));
  }

  const eventRes = await fetch(`${BASE}/api/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${orgToken}`
    },
    body: JSON.stringify({
      title: "Race V2 — capacity 2",
      description: "Prueba de overbooking atómico",
      category: "workshop",
      date: "2027-11-15T18:00:00.000Z",
      location: "Online",
      capacity: 2,
      price: 0,
      status: "published"
    })
  });
  const eventData = await json(eventRes);
  if (eventData.status !== 201) {
    throw new Error(`No se pudo crear evento: ${JSON.stringify(eventData.body)}`);
  }

  const eventId = eventData.body.data._id;
  console.log(`Evento ${eventId} capacity=2`);

  const endpoint = `${BASE}/api/events/${eventId}/tickets`;
  const results = await Promise.all(
    tokens.map(async (token, i) => {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: 1 })
      });
      const body = await res.json().catch(() => ({}));
      return {
        request: i + 1,
        status: res.status,
        msg: body.message || body.error || ""
      };
    })
  );

  console.table(results);

  const ok = results.filter((r) => r.status === 201).length;
  const denied = results.filter((r) => r.status === 400).length;

  const listRes = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${orgToken}` }
  });
  const listBody = await listRes.json();
  const confirmed = (listBody.data?.tickets || []).filter(
    (t) => t.status === "confirmed"
  ).length;

  console.log(`201: ${ok} | 400: ${denied} | confirmed en DB: ${confirmed}`);

  if (ok !== 2 || denied !== 2 || confirmed !== 2) {
    console.error("FAIL: se esperaba 2×201, 2×400 y exactamente 2 confirmed");
    process.exit(1);
  }

  console.log("PASS: sin overbooking (V2 atómico)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
