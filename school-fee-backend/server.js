const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(
  cors({
    origin: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);
app.use(express.json());

const students = {
  '11079': {
    student: {
      id: '11079',
      name: 'Isory Jalloh',
      admissionNo: '11079',
      className: 'year 3',
    },
    feeStructure: [
      { name: 'Tuition', amount: 900 },
      { name: 'Books & supplies', amount: 300 },
      { name: 'Sports fees', amount: 300 },
    ],
    totalDue: 1500,
    totalPaid: 0,
    outstanding: 1500,
    payments: [],
  },
  '11080': {
    student: {
      id: '11080',
      name: 'Fatmata Kuyateh',
      admissionNo: '11080',
      className: 'year 2',
    },
    feeStructure: [
      { name: 'Tuition', amount: 800 },
      { name: 'Lab fees', amount: 200 },
    ],
    totalDue: 1000,
    totalPaid: 1000,
    outstanding: 0,
    payments: [
      {
        amount: 1000,
        method: 'Bank Deposit',
        reference: 'ABC123',
        date: '2026-01-10',
        receiptNo: 'R-1001',
      },
    ],
  },
};

const studentRoutes = ['/student/:id', '/api/students/:id'];
const paymentRoutes = ['/student/:id/payments', '/api/students/:id/payments'];

const findStudent = (id) => students[id] || null;

const createPaymentRecord = (payment = {}) => ({
  amount: Number(payment.amount) || 0,
  method: payment.method || 'Unknown',
  reference: payment.reference || '',
  date: payment.date || new Date().toISOString().slice(0, 10),
  receiptNo: `R-${Date.now()}`,
});

const sendStudentNotFound = (res) => res.status(404).json({ error: 'Student not found' });

app.get(studentRoutes, (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) return sendStudentNotFound(res);

  return res.json(student);
});

app.get(paymentRoutes, (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) return sendStudentNotFound(res);

  return res.json(student.payments);
});

app.post(paymentRoutes, (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) return sendStudentNotFound(res);

  const payment = createPaymentRecord(req.body);
  student.payments.push(payment);
  student.totalPaid += payment.amount;
  student.outstanding = Math.max(student.totalDue - student.totalPaid, 0);

  return res.status(201).json({ payment });
});

app.use((req, res) => res.status(404).json({ error: 'Endpoint not found' }));

app.listen(PORT, () => console.log(`Server running on ${PORT}`));