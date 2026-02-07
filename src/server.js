const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { signup, login } = require('./auth/controller');
const { createSubscription, handleWebhook } = require('./stripe/controller');
const { pushToGitHub } = require('./utils/githubSync');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

app.get('/', (req, res) => res.send('MVP Backend is running 🚀'));

app.post('/api/auth/signup', signup);
app.post('/api/auth/login', login);
app.post('/api/stripe/create-subscription', createSubscription);
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleWebhook);
app.post('/api/github/push', pushToGitHub);

app.listen(PORT, () => {
  console.log(`MVP Backend running on port ${PORT}`);
});
