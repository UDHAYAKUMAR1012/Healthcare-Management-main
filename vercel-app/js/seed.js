/**
 * seed.js — Demo Data Seeder
 * Seeds the same data as DataInitializer.java on first visit.
 * Must be loaded AFTER db.js.
 */
(function seedDatabase() {
  if (DB.isSeeded()) return;

  // ─── Users ────────────────────────────────────────────────
  const pw = (p) => DB.simpleHash(p);

  // Admin
  DB.users.createWithId({ id: 1, username: 'admin', passwordHash: pw('admin123'), role: 'ADMIN', migrantWorkerId: null });
  // Hospital staff
  DB.users.createWithId({ id: 2, username: 'hospital1', passwordHash: pw('hospital123'), role: 'HOSPITAL', migrantWorkerId: null });
  DB.users.createWithId({ id: 3, username: 'hospital2', passwordHash: pw('hospital123'), role: 'HOSPITAL', migrantWorkerId: null });

  // ─── Workers ──────────────────────────────────────────────
  const w1 = DB.workers.createWithId({
    id: 1, healthId: 'MHR-RK01-0001', name: 'Ravi Kumar', age: 32, gender: 'Male',
    phoneNumber: '9876500001', emergencyContact: 'Sita Kumar - 9876500010',
    employerDetails: 'ABC Constructions Pvt Ltd', originState: 'Bihar',
    workSector: 'Construction', addressInKerala: 'Ernakulam, Kakkanad',
    arrivalDate: '2024-06-15', registrationDate: '2024-06-15'
  });
  const w2 = DB.workers.createWithId({
    id: 2, healthId: 'MHR-SD02-0002', name: 'Sunita Devi', age: 28, gender: 'Female',
    phoneNumber: '9876500002', emergencyContact: 'Ram Devi - 9876500020',
    employerDetails: 'Green Fields Agro', originState: 'West Bengal',
    workSector: 'Agriculture', addressInKerala: 'Thrissur, Kunnamkulam',
    arrivalDate: '2024-08-01', registrationDate: '2024-08-01'
  });
  const w3 = DB.workers.createWithId({
    id: 3, healthId: 'MHR-MI03-0003', name: 'Mohammed Irfan', age: 41, gender: 'Male',
    phoneNumber: '9876500003', emergencyContact: 'Fatima Irfan - 9876500030',
    employerDetails: 'Kerala Marine Exports', originState: 'Odisha',
    workSector: 'Other', addressInKerala: 'Kollam, Neendakara',
    arrivalDate: '2023-11-10', registrationDate: '2023-11-10'
  });
  const w4 = DB.workers.createWithId({
    id: 4, healthId: 'MHR-LN04-0004', name: 'Lakshmi Nair', age: 35, gender: 'Female',
    phoneNumber: '9876500004', emergencyContact: 'Gopi Nair - 9876500040',
    employerDetails: 'Happy Homes Agency', originState: 'Tamil Nadu',
    workSector: 'Domestic', addressInKerala: 'Thiruvananthapuram, Kowdiar',
    arrivalDate: '2024-01-20', registrationDate: '2024-01-20'
  });
  const w5 = DB.workers.createWithId({
    id: 5, healthId: 'MHR-RS05-0005', name: 'Rajesh Singh', age: 29, gender: 'Male',
    phoneNumber: '9876500005', emergencyContact: 'Meena Singh - 9876500050',
    employerDetails: 'Royal Kitchen Caterers', originState: 'Rajasthan',
    workSector: 'Other', addressInKerala: 'Kozhikode, Mavoor Road',
    arrivalDate: '2024-03-05', registrationDate: '2024-03-05'
  });
  const w6 = DB.workers.createWithId({
    id: 6, healthId: 'MHR-PS06-0006', name: 'Priya Sharma', age: 26, gender: 'Female',
    phoneNumber: '9876500006', emergencyContact: 'Anil Sharma - 9876500060',
    employerDetails: 'Kochi Textiles Ltd', originState: 'Uttar Pradesh',
    workSector: 'Manufacturing', addressInKerala: 'Ernakulam, Aluva',
    arrivalDate: '2024-05-12', registrationDate: '2024-05-12'
  });

  // Worker user accounts
  DB.users.createWithId({ id: 4, username: 'worker1', passwordHash: pw('worker123'), role: 'WORKER', migrantWorkerId: 1 });
  DB.users.createWithId({ id: 5, username: 'worker2', passwordHash: pw('worker123'), role: 'WORKER', migrantWorkerId: 2 });
  DB.users.createWithId({ id: 6, username: 'worker3', passwordHash: pw('worker123'), role: 'WORKER', migrantWorkerId: 3 });
  DB.users.createWithId({ id: 7, username: 'worker4', passwordHash: pw('worker123'), role: 'WORKER', migrantWorkerId: 4 });
  DB.users.createWithId({ id: 8, username: 'worker5', passwordHash: pw('worker123'), role: 'WORKER', migrantWorkerId: 5 });
  DB.users.createWithId({ id: 9, username: 'worker6', passwordHash: pw('worker123'), role: 'WORKER', migrantWorkerId: 6 });

  // ─── Health Records ───────────────────────────────────────
  // Worker 1 - Ravi Kumar
  DB.healthRecords.createWithId({
    id: 1, migrantWorkerId: 1, bloodGroup: 'B+', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-01-10', allergies: 'Dust',
    chronicConditions: 'None', notes: 'General checkup — all clear',
    visitDate: '2025-01-10T09:00:00', symptoms: 'None',
    diagnosis: 'Healthy', prescriptions: 'Multivitamins', labTests: 'CBC, Blood Sugar — Normal'
  });
  DB.healthRecords.createWithId({
    id: 2, migrantWorkerId: 1, bloodGroup: 'B+', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'Recovered',
    lastScreeningDate: '2025-02-15', allergies: 'Dust',
    chronicConditions: 'None', notes: 'Construction site injury follow-up',
    visitDate: '2025-02-15T11:30:00', symptoms: 'Cough, mild fever',
    diagnosis: 'Acute Bronchitis', prescriptions: 'Azithromycin 500mg, Cough syrup',
    labTests: 'Chest X-Ray — Clear'
  });
  // Worker 2 - Sunita Devi
  DB.healthRecords.createWithId({
    id: 3, migrantWorkerId: 2, bloodGroup: 'O+', screeningStatus: 'Screened',
    vaccinationStatus: 'Partial', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-01-20', allergies: 'Penicillin',
    chronicConditions: 'Mild anaemia', notes: 'Needs iron supplements',
    visitDate: '2025-01-20T10:00:00', symptoms: 'Fatigue, pallor',
    diagnosis: 'Iron-deficiency anaemia', prescriptions: 'Ferrous sulfate 200mg daily',
    labTests: 'Hb: 9.8 g/dL, Serum Ferritin: Low'
  });
  DB.healthRecords.createWithId({
    id: 4, migrantWorkerId: 2, bloodGroup: 'O+', screeningStatus: 'Screened',
    vaccinationStatus: 'Partial', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-03-05', allergies: 'Penicillin',
    chronicConditions: 'Mild anaemia', notes: 'Follow-up — improvement noted',
    visitDate: '2025-03-05T14:00:00', symptoms: 'Improving energy levels',
    diagnosis: 'Anaemia improving', prescriptions: 'Continue iron supplements',
    labTests: 'Hb: 10.9 g/dL'
  });
  // Worker 3 - Mohammed Irfan
  DB.healthRecords.createWithId({
    id: 5, migrantWorkerId: 3, bloodGroup: 'A+', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'Under Observation',
    lastScreeningDate: '2025-02-01', allergies: 'None',
    chronicConditions: 'Hypertension', notes: 'BP monitoring required',
    visitDate: '2025-02-01T09:30:00', symptoms: 'Headaches, dizziness',
    diagnosis: 'Hypertension Stage 1', prescriptions: 'Amlodipine 5mg daily',
    labTests: 'ECG — Normal, BP: 150/95'
  });
  DB.healthRecords.createWithId({
    id: 6, migrantWorkerId: 3, bloodGroup: 'A+', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-03-15', allergies: 'None',
    chronicConditions: 'Hypertension', notes: 'BP controlled with medication',
    visitDate: '2025-03-15T10:00:00', symptoms: 'No symptoms',
    diagnosis: 'Hypertension controlled', prescriptions: 'Continue Amlodipine 5mg',
    labTests: 'BP: 130/85'
  });
  // Worker 4 - Lakshmi Nair
  DB.healthRecords.createWithId({
    id: 7, migrantWorkerId: 4, bloodGroup: 'AB+', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-01-25', allergies: 'Shellfish',
    chronicConditions: 'None', notes: 'Routine screening',
    visitDate: '2025-01-25T11:00:00', symptoms: 'Joint pain',
    diagnosis: 'Vitamin D deficiency', prescriptions: 'Cholecalciferol 60K weekly',
    labTests: 'Vitamin D: 12 ng/mL (Low)'
  });
  DB.healthRecords.createWithId({
    id: 8, migrantWorkerId: 4, bloodGroup: 'AB+', screeningStatus: 'Pending',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'None',
    lastScreeningDate: null, allergies: 'Shellfish',
    chronicConditions: 'None', notes: 'Due for follow-up screening',
    visitDate: null, symptoms: null, diagnosis: null, prescriptions: null, labTests: null
  });
  // Worker 5 - Rajesh Singh
  DB.healthRecords.createWithId({
    id: 9, migrantWorkerId: 5, bloodGroup: 'A-', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-02-20', allergies: 'None',
    chronicConditions: 'None', notes: 'Food handler fitness certificate issued',
    visitDate: '2025-02-20T08:30:00', symptoms: 'None',
    diagnosis: 'Fit for food handling', prescriptions: 'None',
    labTests: 'Stool test — Negative, Hepatitis B — Negative'
  });
  DB.healthRecords.createWithId({
    id: 10, migrantWorkerId: 5, bloodGroup: 'A-', screeningStatus: 'Screened',
    vaccinationStatus: 'Complete', infectiousDiseaseStatus: 'Recovered',
    lastScreeningDate: '2025-04-01', allergies: 'None',
    chronicConditions: 'None', notes: 'Recovered from gastroenteritis',
    visitDate: '2025-04-01T15:00:00', symptoms: 'Stomach cramps, diarrhoea',
    diagnosis: 'Acute gastroenteritis', prescriptions: 'ORS, Ciprofloxacin 500mg',
    labTests: 'Stool culture — E. coli'
  });
  // Worker 6 - Priya Sharma
  DB.healthRecords.createWithId({
    id: 11, migrantWorkerId: 6, bloodGroup: 'B-', screeningStatus: 'Screened',
    vaccinationStatus: 'Partial', infectiousDiseaseStatus: 'None',
    lastScreeningDate: '2025-02-10', allergies: 'Latex',
    chronicConditions: 'None', notes: 'Needs Hepatitis B vaccination dose 2',
    visitDate: '2025-02-10T09:00:00', symptoms: 'Skin rash on hands',
    diagnosis: 'Contact dermatitis (latex allergy)', prescriptions: 'Hydrocortisone cream, Antihistamines',
    labTests: 'Skin prick test — Positive for latex'
  });
  DB.healthRecords.createWithId({
    id: 12, migrantWorkerId: 6, bloodGroup: 'B-', screeningStatus: 'Pending',
    vaccinationStatus: 'Partial', infectiousDiseaseStatus: 'None',
    lastScreeningDate: null, allergies: 'Latex',
    chronicConditions: 'None', notes: 'Pending vaccination follow-up',
    visitDate: null, symptoms: null, diagnosis: null, prescriptions: null, labTests: null
  });

  // ─── Appointments ─────────────────────────────────────────
  const now = new Date();
  const futureDate = (daysAhead, hour, min) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hour, min, 0, 0);
    return d.toISOString().slice(0, 19);
  };

  DB.appointments.createWithId({
    id: 1, migrantWorkerId: 1,
    appointmentDate: futureDate(7, 9, 0),
    purpose: 'Follow-up', status: 'Scheduled', notes: 'Bronchitis follow-up'
  });
  DB.appointments.createWithId({
    id: 2, migrantWorkerId: 2,
    appointmentDate: futureDate(10, 14, 30),
    purpose: 'Screening', status: 'Confirmed', notes: 'Anaemia re-check'
  });
  DB.appointments.createWithId({
    id: 3, migrantWorkerId: 3,
    appointmentDate: futureDate(5, 10, 0),
    purpose: 'Treatment', status: 'Scheduled', notes: 'BP monitoring'
  });
  DB.appointments.createWithId({
    id: 4, migrantWorkerId: 4,
    appointmentDate: futureDate(14, 11, 0),
    purpose: 'Follow-up', status: 'Pending', notes: 'Vitamin D follow-up screening'
  });
  DB.appointments.createWithId({
    id: 5, migrantWorkerId: 5,
    appointmentDate: futureDate(3, 8, 30),
    purpose: 'Screening', status: 'Scheduled', notes: 'Post-recovery food handler re-certification'
  });
  DB.appointments.createWithId({
    id: 6, migrantWorkerId: 6,
    appointmentDate: futureDate(8, 9, 30),
    purpose: 'Vaccination', status: 'Scheduled', notes: 'Hepatitis B dose 2'
  });

  DB.markSeeded();
  console.log('✅ Demo data seeded (6 workers, 12 health records, 6 appointments)');
})();
