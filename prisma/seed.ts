
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import { Pool } from 'pg';

const connectionString = process.env.DIRECT_URL;

if (!connectionString) {
  throw new Error('DIRECT_URL belum dikonfigurasi di .env');
}

const pool = new Pool({
  connectionString,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Memulai seeding database...');

  // ==================================
  // 1. SEED ADMIN
  // ==================================

  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  const admin = await prisma.users.upsert({
    where: {
      email: 'admin@gmail.com',
    },
    update: {},
    create: {
      name: 'Administrator',
      email: 'admin@gmail.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log(`Admin berhasil dibuat: ${admin.email}`);

  // ==================================
  // 2. SEED ELECTRICITY SERVICES
  // ==================================

  const services = [
    {
      code: 'R1-450',
      name: 'Rumah Tangga',
      data: 'Subsidi',
      powerVa: 450,
      pricePerKwh: 415,
      isActive: true,
    },
    {
      code: 'R1-900',
      name: 'Rumah Tangga',
      data: 'Subsidi',
      powerVa: 900,
      pricePerKwh: 605,
      isActive: true,
    },
    {
      code: 'R1-1300',
      name: 'Rumah Tangga',
      data: 'Non Subsidi',
      powerVa: 1300,
      pricePerKwh: 1444.70,
      isActive: true,
    },
    {
      code: 'R2-2200',
      name: 'Rumah Tangga',
      data: 'Non Subsidi',
      powerVa: 2200,
      pricePerKwh: 1444.70,
      isActive: true,
    },
  ];

  for (const service of services) {
    await prisma.electricityService.upsert({
      where: {
        code: service.code,
      },
      update: {},
      create: service,
    });
  }

  console.log(`${services.length} layanan listrik berhasil dibuat`);

  console.log('Seeding database berhasil!');
}

main()
  .catch((error) => {
    console.error('Seeding gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
