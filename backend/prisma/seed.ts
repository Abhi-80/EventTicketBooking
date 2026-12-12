/**
 * Seeds the database with an admin, a demo user and sample events.
 * Safe to run repeatedly: users are upserted by email, events by code.
 *
 *   npm run seed
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DAY_MS = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number, hour = 19) => {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const users = [
  { name: 'Admin', email: 'admin@example.com', password: 'Admin123!', role: 'ADMIN' },
  { name: 'Demo User', email: 'user@example.com', password: 'User1234!', role: 'USER' },
];

const events = [
  { code: 'CONC-001', name: 'Midnight Strings Live', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'concert', startsAt: daysFromNow(5, 20), price: 1499, seatsAvailable: 120 },
  { code: 'CONF-001', name: 'DevSummit India 2026', venue: 'HICC, Hyderabad', category: 'conference', startsAt: daysFromNow(12, 9), price: 2999, seatsAvailable: 300 },
  { code: 'SPRT-001', name: 'City Derby: United vs Rovers', venue: 'Salt Lake Stadium, Kolkata', category: 'sports', startsAt: daysFromNow(8, 17), price: 799, seatsAvailable: 0 }, // sold out
  { code: 'THTR-001', name: 'The Glass Lantern', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', startsAt: daysFromNow(3, 19), price: 650, seatsAvailable: 45 },
  { code: 'CONC-002', name: 'Indie Nights: Open Air', venue: 'Phoenix Marketcity, Bengaluru', category: 'concert', startsAt: daysFromNow(20, 18), price: 999, seatsAvailable: 250 },
  { code: 'CONF-002', name: 'Product Design Forum', venue: 'Bombay Exhibition Centre, Mumbai', category: 'conference', startsAt: daysFromNow(30, 10), price: 1999, seatsAvailable: 80 },
  { code: 'THTR-000', name: 'Last Season Finale (past)', venue: 'Ranga Shankara, Bengaluru', category: 'theatre', startsAt: daysFromNow(-3, 19), price: 500, seatsAvailable: 10 },
];

async function main(): Promise<void> {
  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, passwordHash },
      create: { name: user.name, email: user.email, role: user.role, passwordHash },
    });
  }

  for (const event of events) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: event,
      create: event,
    });
  }

  console.log(`Seeded ${users.length} users and ${events.length} events.`);
  console.log('Admin login: admin@example.com / Admin123!');
  console.log('User login:  user@example.com / User1234!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
