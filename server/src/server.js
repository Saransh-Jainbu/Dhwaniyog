const { port } = require('./config/env');
const { migrate } = require('./db');
const app = require('./app');

migrate()
  .then(() => {
    console.log('Database ready');
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((err) => { console.error('Database connection failed:', err.message); process.exit(1); });
