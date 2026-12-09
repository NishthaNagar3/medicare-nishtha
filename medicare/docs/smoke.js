const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }
  });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body };
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function login(email, password) {
  const r = await req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  assert(r.status === 200 && r.body.token, `Login failed for ${email}: ${r.status}`);
  return r.body;
}

async function run() {
  console.log('1. Checking unauthenticated access -> 401');
  const noTok = await req('/appointments');
  assert(noTok.status === 401, `Expected 401 without token, got ${noTok.status}`);
  const noTokReport = await req('/lab-bookings/1/report');
  assert(noTokReport.status === 401, `Expected 401 on unauthenticated lab report, got ${noTokReport.status}`);

  console.log('2. Logging in all 4 roles');
  const [pat, doc, pharma, admin] = await Promise.all([
    login('priya@medicare.in', 'patient123'),
    login('dr.rao@medicare.in', 'doctor123'),
    login('pharma@medicare.in', 'pharma123'),
    login('admin@medicare.in', 'admin123')
  ]);
  const auth = (t) => ({ Authorization: `Bearer ${t}` });

  console.log('3. Checking role protection (patient -> admin 403, pharmacist -> Rx 200)');
  const forbid = await req('/admin/stats', { headers: auth(pat.token) });
  assert(forbid.status === 403, `Expected 403 for patient->admin, got ${forbid.status}`);
  const pharmaRx = await req('/prescriptions', { headers: auth(pharma.token) });
  assert(pharmaRx.status === 200, `Expected 200 for pharmacist->prescriptions, got ${pharmaRx.status}`);

  console.log('4. Finding doctor, checking specializations/calendar, testing double-book -> 409');
  const specs = await req('/doctors/specializations');
  assert(specs.status === 200 && specs.body.includes('Cardiology'), 'Expected specializations endpoint');
  const docs = await req('/doctors?search=fever');
  assert(docs.status === 200 && docs.body.data.length > 0, 'Expected symptom search fever->General Physician');
  const targetDoc = docs.body.data[0];
  const nextSlot = targetDoc.next_slot;
  assert(nextSlot && nextSlot.date && nextSlot.time, 'Expected next_slot on doctor');

  const cal = await req(`/doctors/${targetDoc.id}/calendar?month=${nextSlot.date.slice(0, 7)}`);
  assert(cal.status === 200 && Array.isArray(cal.body.days), 'Expected calendar days array');

  const book1 = await req('/appointments', {
    method: 'POST',
    headers: auth(pat.token),
    body: JSON.stringify({ doctor_id: targetDoc.id, appointment_date: nextSlot.date, slot_time: nextSlot.time, reason: 'Smoke test' })
  });
  assert(book1.status === 201, `First booking failed: ${book1.status} ${JSON.stringify(book1.body)}`);

  const pat2 = await login('rahul@medicare.in', 'patient123');
  const book2 = await req('/appointments', {
    method: 'POST',
    headers: auth(pat2.token),
    body: JSON.stringify({ doctor_id: targetDoc.id, appointment_date: nextSlot.date, slot_time: nextSlot.time, reason: 'Double book test' })
  });
  assert(book2.status === 409, `Expected 409 on double book, got ${book2.status}`);

  console.log('5. Verifying patient data isolation & completed-visit review rule');
  const stealCancel = await req(`/appointments/${book1.body.id}/cancel`, { method: 'PUT', headers: auth(pat2.token) });
  assert(stealCancel.status === 403, `Expected 403 on cross-patient cancel, got ${stealCancel.status}`);
  const pat1RxList = await req('/prescriptions', { headers: auth(pat.token) });
  assert(pat1RxList.status === 200 && pat1RxList.body.data.length > 0, 'Expected Priya to have seeded Rx');
  const stealRx = await req(`/prescriptions/${pat1RxList.body.data[0].id}`, { headers: auth(pat2.token) });
  assert(stealRx.status === 403, `Expected 403 on cross-patient Rx read, got ${stealRx.status}`);
  const stealLab = await req('/lab-bookings/1/report', { headers: auth(pat2.token) });
  assert(stealLab.status === 403, `Expected 403 on cross-patient lab report, got ${stealLab.status}`);
  const unvisitedReview = await req(`/doctors/${targetDoc.id}/reviews`, {
    method: 'POST',
    headers: auth(pat.token),
    body: JSON.stringify({ rating: 5, comment: 'Never visited' })
  });
  assert(unvisitedReview.status === 403, `Expected 403 when reviewing without completed visit, got ${unvisitedReview.status}`);

  console.log('6. Testing pharmacy qty > stock -> 400 and stock decrement on valid order');
  const medsRes = await req('/medicines?limit=100');
  const med = medsRes.body.data.find((m) => m.stock >= 5 && !m.expired);
  assert(med, 'Expected healthy medicine in stock');
  const origStock = med.stock;

  const overOrder = await req('/orders', {
    method: 'POST',
    headers: auth(pat.token),
    body: JSON.stringify({ items: [{ medicine_id: med.id, qty: origStock + 50 }] })
  });
  assert(overOrder.status === 400, `Expected 400 for qty>stock, got ${overOrder.status}`);

  const validOrder = await req('/orders', {
    method: 'POST',
    headers: auth(pat.token),
    body: JSON.stringify({ items: [{ medicine_id: med.id, qty: 2 }] })
  });
  assert(validOrder.status === 201, `Expected 201 for valid order, got ${validOrder.status}`);

  const medsAfter = await req('/medicines?limit=100');
  const medAfter = medsAfter.body.data.find((m) => m.id === med.id);
  assert(medAfter.stock === origStock - 2, `Expected stock ${origStock - 2}, got ${medAfter.stock}`);

  console.log('7. Testing pharmacist order fulfilment, doctor queue/profile, and admin stats/CSV');
  const fulfil = await req(`/orders/${validOrder.body.id}/status`, {
    method: 'PUT',
    headers: auth(pharma.token),
    body: JSON.stringify({ status: 'DELIVERED' })
  });
  assert(fulfil.status === 200 && fulfil.body.status === 'DELIVERED', 'Expected order DELIVERED');

  const dQueue = await req('/doctor/queue', { headers: auth(doc.token) });
  assert(dQueue.status === 200 && Array.isArray(dQueue.body), 'Expected doctor queue array');

  const aStats = await req('/admin/stats', { headers: auth(admin.token) });
  assert(aStats.status === 200 && aStats.body.totalDoctors >= 6 && typeof aStats.body.departmentsCount === 'number', 'Expected admin stats');

  const a7d = await req('/admin/appointments-7d', { headers: auth(admin.token) });
  assert(a7d.status === 200 && a7d.body.length === 7 && a7d.body[0].dayLabel, 'Expected 7-day line chart data with dayLabel');

  const aPats = await req('/admin/patients', { headers: auth(admin.token) });
  assert(aPats.status === 200 && typeof aPats.body.data[0]?.total_visits === 'number', 'Expected total_visits on admin patients');

  const csvRes = await fetch(`${BASE}/admin/export/appointments.csv`, { headers: auth(admin.token) });
  assert(csvRes.status === 200, 'Expected 200 for CSV export');

  console.log('8. Testing MediBot /api/ai/chat role-scoped responses and clinical safety');
  const aiGuest = await req('/ai/chat', { method: 'POST', body: JSON.stringify({ message: 'How do I sign in?' }) });
  assert(aiGuest.status === 200 && aiGuest.body.provider === 'deterministic-copilot', 'Expected guest MediBot response');

  const aiSafety = await req('/ai/chat', { method: 'POST', headers: auth(pat.token), body: JSON.stringify({ message: 'Can you diagnose chest pain and prescribe dosage?' }) });
  assert(aiSafety.status === 200 && aiSafety.body.reply.includes('Clinical Safety Notice'), 'Expected MediBot safety guard');

  const aiAdmin = await req('/ai/chat', { method: 'POST', headers: auth(admin.token), body: JSON.stringify({ message: 'Summarize hospital metrics' }) });
  assert(aiAdmin.status === 200 && aiAdmin.body.reply.includes('Hospital snapshot'), 'Expected Admin MediBot summary');

  console.log('ALL SMOKE TESTS PASSED!');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
