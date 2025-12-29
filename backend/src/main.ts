/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import express from 'express';
import cors from 'cors';
import axios from 'axios'; 

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);

app.use(cors());
app.use(express.json());

// In-memory store
let savedOrder: any = null;

// Root
app.get('/api', (req, res) => {
  res.send({ message: 'Welcome to backend!' });
});

// Save order
app.post('/api/order', (req, res) => {
  savedOrder = req.body;
  res.send({ message: 'Order saved successfully.' });
});

// Get saved order
app.get('/api/order', (req, res) => {
  if (!savedOrder) {
    return res.status(404).send({ message: 'No order found' });
  }
  res.send(savedOrder);
});

// Get mock exchange rates
app.get('/api/rates', async (req, res) => {
  try {
    const { data } = await axios.get('https://api.apilayer.com/exchangerates_data/latest', {
      params: { base: 'CAD', symbols: 'USD,EUR' },
      headers: {
        apikey: '56979d1a5fbca8521a5de76a6691a6ae',
      },
    });

    res.send({
      rates: {
        CAD: 1.0,
        USD: data.rates.USD,
        EUR: data.rates.EUR,
      },
    });
  } catch (error) {
    console.error('Exchange rate API failed:', error.message || error);
    res.send({
      rates: {
        CAD: 1.0,
        USD: 0.73,
        EUR: 0.67,
      },
    });
  }
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`Listening at http://0.0.0.0:${port}/api`);
});
