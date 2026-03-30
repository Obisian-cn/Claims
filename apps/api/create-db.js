const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  password: 'password', // or 'postgres' or leave empty
  port: 5432,
});

async function main() {
  try {
    await client.connect();
    const res = await client.query("SELECT datname FROM pg_catalog.pg_database WHERE datname = 'claims_db'");
    if (res.rowCount === 0) {
      console.log('claims_db not found, creating it...');
      await client.query('CREATE DATABASE "claims_db";');
      console.log('Created claims_db successfully.');
    } else {
      console.log('claims_db already exists.');
    }
  } catch (error) {
    console.error('Error creating database:', error);
  } finally {
    await client.end();
  }
}

main();
