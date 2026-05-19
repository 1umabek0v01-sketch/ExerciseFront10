const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();

app.use(cors());
app.use(bodyParser.json());

app.get('/', (req, res) => {
  res.send('Portfolio API работает 🚀');
});

const url = 'mongodb://127.0.0.1:27017';

const client = new MongoClient(url);

let db;

async function startServer() {
  try {
    await client.connect();

    console.log('MongoDB connected');

    db = client.db('portfolioDB');

    // CREATE
    app.post('/projects', async (req, res) => {
      try {
        const result = await db.collection('projects').insertOne(req.body);
        res.status(201).json(result);
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    });

    // READ
    app.get('/projects', async (req, res) => {
      try {
        const projects = await db.collection('projects').find().toArray();
        res.json(projects);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // UPDATE
    app.put('/projects/:id', async (req, res) => {
      try {
        const result = await db.collection('projects').updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: req.body }
        );

        res.json(result);
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    });

    // DELETE
    app.delete('/projects/:id', async (req, res) => {
      try {
        await db.collection('projects').deleteOne({
          _id: new ObjectId(req.params.id),
        });

        res.json({ message: 'Deleted successfully' });
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    });

    // FILTER
    app.get('/projects/category/:category', async (req, res) => {
      try {
        const projects = await db
          .collection('projects')
          .find({ category: req.params.category })
          .toArray();

        res.json(projects);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.listen(3002, () => {
      console.log('Server running → http://localhost:3002');
    });
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

startServer();