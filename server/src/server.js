const mongoose = require('mongoose');
const { port, mongoUri } = require('./config/env');
const app = require('./app');

mongoose.set('sanitizeFilter', true);
mongoose.connect(mongoUri)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((err) => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
