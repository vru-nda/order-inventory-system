import express from 'express';
import routes from './routes/index.js';
import errorHandler from './common/middlewares/errorHandler.js';
import {apiKeyAuth} from './common/middlewares/apiKeyAuth.js';

const app = express();

app.use(express.json());

app.use('/api', apiKeyAuth, routes);

app.get('/', (req, res) => {
  res.json({message: 'API working'});
});

app.use(errorHandler);

export default app;
