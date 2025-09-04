import express from 'express';
import { PrismaClient } from '@prisma/client';
import cors from 'cors';

const app = express();
const prisma = new PrismaClient();
const PORT = 5050;

app.use(cors());
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
  res.send('🚀 Backend is running!');
});

// Get all students
app.get('/api/students', async (req, res) => {
  const students = await prisma.student.findMany();
  res.json(students);
});

// Add a new student
app.post('/api/students', async (req, res) => {
  const { name, grade, section, roll, email } = req.body;
  const student = await prisma.student.create({
    data: { name, grade, section, roll, email },
  });
  res.json(student);
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});