const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(cors()); // allow cross-origin (mobile app in network)
app.use(bodyParser.json());

let lastReading = null;

// POST endpoint to receive data from ESP32
app.post('/sensordata', (req, res) => {
  const data = req.body;
  data.receivedAt = new Date().toISOString();
  console.log('Received:', data);
  lastReading = data;

  // append to log
  fs.appendFile('data.log', JSON.stringify(data) + '\n', err => {
    if (err) console.error('Append error', err);
  });

  res.json({ status: 'ok', storedAt: data.receivedAt });
});

// GET endpoint for Android app to fetch last reading
app.get('/latest', (req, res) => {
  if (!lastReading) return res.status(404).json({ error: 'no data yet' });
  res.json(lastReading);
});

// Optional: return all log
app.get('/log', (req, res) => {
  res.sendFile(__dirname + '/data.log');
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
