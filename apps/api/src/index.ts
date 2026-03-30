import * as dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { sequelize } from './config/database';
import { User, Claim, ClaimDocument, ClaimValidation, ClaimTimeline } from './config/models';
import { authRoutes } from './modules/auth/auth.routes';
import { claimRoutes } from './modules/claim/claim.routes';
import path from 'path';
import { Role } from 'types';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/auth', authRoutes);
app.use('/claims', claimRoutes);

const initDb = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');
    // In production use migrations instead of sync
    await sequelize.sync({ force: true });
    
    // Seed test users
    await User.bulkCreate([
      { name: 'Vendor User', email: 'vendor@test.com', password: 'password', role: Role.VENDOR },
      { name: 'Validator User', email: 'validator@test.com', password: 'password', role: Role.VALIDATOR },
      { name: 'Manager User', email: 'manager@test.com', password: 'password', role: Role.MANAGER },
    ], { individualHooks: true });
    console.log('Database seeded.');
    
    const port = process.env.PORT || 4000;
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

initDb();
