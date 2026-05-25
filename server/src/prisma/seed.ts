import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding MediConsult database...');

  // Admin
  const adminHash = await bcrypt.hash('Admin@123', 12);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mediconsult.com' },
    update: {},
    create: {
      email: 'admin@mediconsult.com',
      password: adminHash,
      role: 'ADMIN',
      admin: { create: { firstName: 'Super', lastName: 'Admin' } },
    },
  });
  console.log('✅ Admin created:', adminUser.email);

  // Doctor 1
  const d1Hash = await bcrypt.hash('TempPass@1', 12);
  const doc1 = await prisma.user.upsert({
    where: { email: 'dr.sarah@mediconsult.com' },
    update: {},
    create: {
      email: 'dr.sarah@mediconsult.com',
      password: d1Hash,
      role: 'DOCTOR',
      mustChangePassword: false,
      doctor: {
        create: {
          firstName: 'Sarah',
          lastName: 'Mitchell',
          specialty: 'Cardiology',
          licenseNumber: 'LIC-001-CARD',
          phone: '+1-555-0101',
          bio: 'Board-certified cardiologist with 12 years of experience in preventive cardiology and heart disease management.',
          consultationFee: 25000,
          rating: 4.8,
          totalConsultations: 243,
          isVerified: true,
          availability: {
            create: [
              { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotDuration: 30 },
              { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', slotDuration: 30 },
              { dayOfWeek: 3, startTime: '09:00', endTime: '13:00', slotDuration: 30 },
              { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', slotDuration: 30 },
              { dayOfWeek: 5, startTime: '09:00', endTime: '12:00', slotDuration: 30 },
            ],
          },
        },
      },
    },
  });
  console.log('✅ Doctor 1 created:', doc1.email);

  // Doctor 2
  const d2Hash = await bcrypt.hash('TempPass@2', 12);
  const doc2 = await prisma.user.upsert({
    where: { email: 'dr.james@mediconsult.com' },
    update: {},
    create: {
      email: 'dr.james@mediconsult.com',
      password: d2Hash,
      role: 'DOCTOR',
      mustChangePassword: false,
      doctor: {
        create: {
          firstName: 'James',
          lastName: 'Okafor',
          specialty: 'General Practice',
          licenseNumber: 'LIC-002-GP',
          phone: '+1-555-0202',
          bio: 'Family physician focused on comprehensive primary care and chronic disease management for all ages.',
          consultationFee: 12000,
          rating: 4.6,
          totalConsultations: 512,
          isVerified: true,
          availability: {
            create: [
              { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', slotDuration: 30 },
              { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', slotDuration: 30 },
              { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', slotDuration: 30 },
              { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', slotDuration: 30 },
              { dayOfWeek: 5, startTime: '08:00', endTime: '14:00', slotDuration: 30 },
            ],
          },
        },
      },
    },
  });
  console.log('✅ Doctor 2 created:', doc2.email);

  // Patient 1
  const p1Hash = await bcrypt.hash('Patient@123', 12);
  const pat1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      password: p1Hash,
      role: 'PATIENT',
      patient: {
        create: {
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: new Date('1990-03-15'),
          gender: 'Male',
          phone: '+1-555-0301',
          address: '123 Oak Street, New York, NY',
          bloodGroup: 'O+',
          allergies: 'Penicillin',
          preferredMode: 'VIDEO',
        },
      },
    },
  });
  console.log('✅ Patient 1 created:', pat1.email);

  // Patient 2
  const p2Hash = await bcrypt.hash('Patient@123', 12);
  const pat2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      password: p2Hash,
      role: 'PATIENT',
      patient: {
        create: {
          firstName: 'Jane',
          lastName: 'Smith',
          dateOfBirth: new Date('1985-07-22'),
          gender: 'Female',
          phone: '+1-555-0302',
          address: '456 Maple Ave, Los Angeles, CA',
          bloodGroup: 'A+',
          preferredMode: 'CHAT',
        },
      },
    },
  });
  console.log('✅ Patient 2 created:', pat2.email);

  // Subscription plans
  await prisma.subscriptionPlan.upsert({
    where: { id: 'plan-free' },
    update: {},
    create: {
      id: 'plan-free',
      name: 'Free',
      price: 0,
      interval: 'monthly',
      features: ['2 consultations/month', 'Chat mode only', 'Basic health blog access'],
      stripePriceId: '',
    },
  });

  await prisma.subscriptionPlan.upsert({
    where: { id: 'plan-basic' },
    update: {},
    create: {
      id: 'plan-basic',
      name: 'Basic',
      price: 8000,
      interval: 'monthly',
      features: ['5 consultations/month', 'Audio & Video modes', 'Health store 10% discount', 'Priority booking'],
      stripePriceId: 'price_basic',
    },
  });

  await prisma.subscriptionPlan.upsert({
    where: { id: 'plan-premium' },
    update: {},
    create: {
      id: 'plan-premium',
      name: 'Premium',
      price: 20000,
      interval: 'monthly',
      features: ['Unlimited consultations', 'All modes', 'Health store 20% discount', 'Priority & same-day booking', 'Dedicated care team', 'Family plan (up to 4 members)'],
      stripePriceId: 'price_premium',
    },
  });
  console.log('✅ Subscription plans created');

  // Sample products
  const products = [
    { name: 'Vitamin D3 Supplement', description: 'High-potency Vitamin D3 for immune support and bone health. 5000 IU per capsule.', price: 8500, stock: 150, category: 'Supplements', images: [] },
    { name: 'Blood Pressure Monitor', description: 'Clinically validated automatic upper arm blood pressure monitor with memory storage.', price: 35000, stock: 50, category: 'Devices', images: [] },
    { name: 'Omega-3 Fish Oil', description: 'Premium EPA & DHA omega-3 fatty acids for heart and brain health.', price: 12000, stock: 200, category: 'Supplements', images: [] },
    { name: 'Digital Thermometer', description: 'Fast-reading digital thermometer with fever alert. Results in 10 seconds.', price: 7500, stock: 75, category: 'Devices', images: [] },
    { name: 'Hand Sanitizer (Pack of 6)', description: 'Hospital-grade 70% isopropyl alcohol hand sanitizer. 250ml bottles.', price: 6500, stock: 300, category: 'Hygiene', images: [] },
    { name: 'Probiotic Complex', description: '50 billion CFU multi-strain probiotic for digestive and immune health.', price: 15000, stock: 120, category: 'Supplements', images: [] },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p }).catch(() => {});
  }
  console.log('✅ Products created');

  // Sample articles
  const doctorRecord = await prisma.doctor.findUnique({ where: { userId: doc1.id } });
  if (doctorRecord) {
    await prisma.healthArticle.upsert({
      where: { slug: 'understanding-hypertension-2024' },
      update: {},
      create: {
        title: 'Understanding Hypertension: The Silent Killer',
        slug: 'understanding-hypertension-2024',
        content: '<h2>What is Hypertension?</h2><p>Hypertension, or high blood pressure, affects over 1 billion people worldwide. It is often called the "silent killer" because it typically has no symptoms...</p>',
        excerpt: 'Learn about hypertension, its risk factors, and evidence-based strategies for managing blood pressure effectively.',
        category: 'Cardiology',
        tags: ['blood pressure', 'heart health', 'prevention'],
        authorName: 'Dr. Sarah Mitchell',
        doctorId: doctorRecord.id,
        isPublished: true,
        status: 'published',
        views: 142,
      },
    });

    await prisma.healthArticle.upsert({
      where: { slug: 'healthy-eating-for-heart-health' },
      update: {},
      create: {
        title: 'Heart-Healthy Eating: A Practical Guide',
        slug: 'healthy-eating-for-heart-health',
        content: '<h2>Diet and Heart Disease</h2><p>Research consistently shows that dietary choices have a profound impact on cardiovascular health...</p>',
        excerpt: 'Discover evidence-based dietary strategies to protect your heart and reduce cardiovascular disease risk.',
        category: 'Nutrition',
        tags: ['diet', 'heart health', 'nutrition'],
        authorName: 'Dr. Sarah Mitchell',
        doctorId: doctorRecord.id,
        isPublished: true,
        status: 'published',
        views: 89,
      },
    });
  }
  console.log('✅ Articles created');

  console.log('\n🎉 Seed complete! Demo accounts:');
  console.log('   Admin:   admin@mediconsult.com / Admin@123');
  console.log('   Doctor:  dr.sarah@mediconsult.com / TempPass@1');
  console.log('   Doctor:  dr.james@mediconsult.com / TempPass@2');
  console.log('   Patient: john@example.com / Patient@123');
  console.log('   Patient: jane@example.com / Patient@123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
