import request from 'supertest';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

let savedOrder: any = null;

app.post('/api/order', (req, res) => {
  savedOrder = req.body;
  res.status(200).send({ message: 'Order saved successfully.' });
});

app.get('/api/order', (req, res) => {
  if (!savedOrder) {
    return res.status(404).send({ message: 'No order found' });
  }
  res.send(savedOrder);
});

// Test file using Jest and Supertest
describe('Backend API', () => {
  it('should save and retrieve an order', async () => {
    const mockOrder = {
      type: 'tshirt',
      color: 'black',
      material: 'light',
      text: 'hello',
      imageName: 'image.png',
      price: 20.95,
    };

    await request(app).post('/api/order').send(mockOrder).expect(200);

    const response = await request(app).get('/api/order').expect(200);
    expect(response.body).toMatchObject(mockOrder);
  });

  it('should return 404 if no order is saved', async () => {
    savedOrder = null;
    await request(app).get('/api/order').expect(404);
  });
});
