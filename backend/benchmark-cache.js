/**
 * Convenience benchmark script for Task 5(b).
 * Measures 3 X-Cache: MISS and 3 X-Cache: HIT response times against the running MediSlot server.
 * Usage: start `node server.js` (with MongoDB seeded), then run `node benchmark-cache.js`.
 */
const BASE_URL = process.env.API_URL || 'http://localhost:5000';

async function timedRequest(path, options = {}) {
  const start = performance.now();
  const res = await fetch(`${BASE_URL}${path}`, options);
  const ms = Number((performance.now() - start).toFixed(2));
  const data = await res.json().catch(() => null);
  return { status: res.status, ms, xCache: res.headers.get('x-cache'), data };
}

async function run() {
  // 1. Login as seeded doctor so we can invalidate cache via PATCH /api/v1/doctors/:id
  const login = await timedRequest('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'doctor@medislot.in',
      password: 'Doctor@123',
    }),
  });

  if (login.status !== 200 || !login.data?.token) {
    throw new Error('Could not log in as doctor@medislot.in. Did you run `npm run seed`?');
  }
  const doctorToken = login.data.token;

  // Fetch once to find a doctor ID to toggle
  const initial = await timedRequest('/api/v1/doctors');
  const targetDoctor = initial.data?.data?.[0];
  if (!targetDoctor) {
    throw new Error('No doctors found in DB. Run `npm run seed` first.');
  }

  const missTimes = [];
  const hitTimes = [];

  for (let i = 1; i <= 3; i++) {
    // Invalidate cache via PATCH /api/v1/doctors/:id (preserving current availability)
    await timedRequest(`/api/v1/doctors/${targetDoctor._id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${doctorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isAvailable: targetDoctor.isAvailable }),
    });

    const miss = await timedRequest('/api/v1/doctors');
    missTimes.push(miss.ms);
    console.log(`Run ${i} MISS -> X-Cache: ${miss.xCache} | ${miss.ms} ms`);

    const hit = await timedRequest('/api/v1/doctors');
    hitTimes.push(hit.ms);
    console.log(`Run ${i} HIT  -> X-Cache: ${hit.xCache} | ${hit.ms} ms`);
  }

  const avg = (arr) => Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2));
  console.log('\n--- Markdown Table for README.md ---');
  console.log(`| Run | X-Cache: MISS (ms) | X-Cache: HIT (ms) |`);
  console.log(`| --- | ---: | ---: |`);
  for (let i = 0; i < 3; i++) {
    console.log(`| Run ${i + 1} | ${missTimes[i]} ms | ${hitTimes[i]} ms |`);
  }
  console.log(`| **Average** | **${avg(missTimes)} ms** | **${avg(hitTimes)} ms** |`);
}

run().catch((err) => {
  console.error('[BENCHMARK] Error:', err.message);
  process.exit(1);
});
