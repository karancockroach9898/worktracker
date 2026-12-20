require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 1. MongoDB Atlas se connect hona
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Atlas se connect ho gaya!'))
  .catch((err) => console.log('Database error:', err));

// 2. Database mein har kaam ka format banana
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false }
});
const Task = mongoose.model('Task', taskSchema);

// 3. READ: Saare kaam padhna
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ _id: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Kaam load karne mein error aaya' });
  }
});

// 4. CREATE: Naya kaam save karna
app.post('/api/tasks', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Kaam khali nahi ho sakta!' });
    }
    const newTask = await Task.create({ title: title.trim() });
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: 'Kaam save karne mein error aaya' });
  }
});

// 5. UPDATE: Kaam ko Done / Undone badalna
app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Kaam nahi mila' });
    }
    task.done = !task.done;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Update karne mein error aaya' });
  }
});

// 6. DELETE: Kaam ko mita dena
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Kaam delete ho gaya!' });
  } catch (err) {
    res.status(500).json({ error: 'Delete karne mein error aaya' });
  }
});

app.listen(PORT, () => {
  console.log('Server chal raha hai: http://localhost:' + PORT);
});