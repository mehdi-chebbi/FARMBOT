import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Seed initial user
  const hashedPassword = await bcrypt.hash('123456', 10);
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    await prisma.user.create({
      data: {
        email: 'khalil@gmail.com',
        password: hashedPassword,
        fullName: 'Khalil',
      },
    });
    console.log('✅ Seeded initial user data.');
  }

  // Seed crops
  const cropOlive = await prisma.cropType.upsert({
    where: { cropName: 'Olivier' },
    update: {
      cropNameAr: 'زيتون',
    },
    create: {
      cropName: 'Olivier',
      cropNameAr: 'زيتون',
    },
  });
  console.log('✅ Upserted crop:', cropOlive);

  const cropTomato = await prisma.cropType.upsert({
    where: { cropName: 'Tomato' },
    update: {
      cropNameAr: 'طماطم',
    },
    create: {
      cropName: 'Tomato',
      cropNameAr: 'طماطم',
    },
  });
  console.log('✅ Upserted crop:', cropTomato);

  // Seed irrigation type
  const irrigationType = await prisma.irrigation.upsert({
    where: { irrigationName: 'DRIP' },
    update: {},
    create: {
      irrigationName: 'DRIP',
      description: 'Drip irrigation system',
    },
  });
  console.log('✅ Upserted irrigation type:', irrigationType);

  // Seed diseases (example)
  const diseaseMildew = await prisma.disease.upsert({
    where: { diseaseName: 'Mildew' },
    update: {
      diseaseNameAr: 'البياض الدقيقي',
    },
    create: {
      diseaseName: 'Mildew',
      diseaseNameAr: 'البياض الدقيقي',
      diseaseDescription: 'Fungal disease affecting many plants',
    },
  });
  console.log('✅ Upserted disease:', diseaseMildew);
}
async function addAdminUser() {
  await prisma.user.upsert({
    where: { email: 'admin@oss.com' },
    update: {
      fullName: 'ADMIN',
      password: bcrypt.hashSync('admin123', 10),
      role: 'Admin',
      isConfirmed: true,
    },
    create: {
      email: 'admin@oss.com',
      fullName: 'Admin',
      password: bcrypt.hashSync('admin123', 10),
      role: 'Admin',
      isConfirmed: true,
    },
  });
}
addAdminUser()
  .then(() => {
    console.log('✅ Admin user added successfully.');
  })
  .catch((error) => {
    console.error('❌ Error adding admin user:', error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
// main()
//   .catch((e) => {
//     console.error('❌ Error during seeding:', e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });
