/* eslint-disable no-console */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@foodlink.org';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@12345';
const ADMIN_NAME = process.env.ADMIN_NAME || 'FoodLink Admin';
const DEMO_PASSWORD = 'Demo@12345';

const categories = ['Cooked Meals', 'Rice & Grains', 'Fruits', 'Vegetables', 'Bakery', 'Packaged Food', 'Dairy', 'Beverages', 'Other'];

const donors = [
  { name: 'Ananya Krishnan', email: 'donor1@foodlink.org', organization: 'Green Leaf Restaurant', city: 'Coimbatore', phone: '9840012345', address: '12 RS Puram Main Rd' },
  { name: 'Rahul Menon', email: 'donor2@foodlink.org', organization: 'Hotel Malabar Residency', city: 'Chennai', phone: '9840012346', address: '45 Anna Salai' },
  { name: 'Priya Subramaniam', email: 'donor3@foodlink.org', organization: 'Spice Route Caterers', city: 'Bengaluru', phone: '9840012347', address: '78 MG Road' },
  { name: 'Karthik Raja', email: 'donor4@foodlink.org', organization: 'Sunrise Bakery & Cafe', city: 'Coimbatore', phone: '9840012348', address: '23 Race Course Rd' },
  { name: 'Divya Balakrishnan', email: 'donor5@foodlink.org', organization: 'Taj Convention Hall', city: 'Chennai', phone: '9840012349', address: '9 OMR' },
];

const ngos = [
  { name: 'Suresh Kumar', email: 'ngo1@foodlink.org', organization: 'Annam Trust', city: 'Coimbatore', phone: '9940011111', address: 'Gandhipuram' },
  { name: 'Lakshmi Narayanan', email: 'ngo2@foodlink.org', organization: 'Helping Hands Foundation', city: 'Chennai', phone: '9940011112', address: 'T Nagar' },
  { name: 'Vignesh Iyer', email: 'ngo3@foodlink.org', organization: 'Seva Bharati', city: 'Bengaluru', phone: '9940011113', address: 'Indiranagar' },
  { name: 'Meena Rajendran', email: 'ngo4@foodlink.org', organization: 'Bright Future NGO', city: 'Coimbatore', phone: '9940011114', address: 'Peelamedu' },
  { name: 'Arjun Pillai', email: 'ngo5@foodlink.org', organization: 'Care & Share Society', city: 'Chennai', phone: '9940011115', address: 'Velachery' },
];

const foodNames = [
  { name: 'Vegetable Biryani', cat: 'Cooked Meals', type: 'VEGETARIAN' },
  { name: 'Chicken Curry with Rice', cat: 'Cooked Meals', type: 'NON_VEGETARIAN' },
  { name: 'Sambar Rice', cat: 'Rice & Grains', type: 'VEGETARIAN' },
  { name: 'Assorted Fresh Fruits', cat: 'Fruits', type: 'VEGAN' },
  { name: 'Mixed Vegetables', cat: 'Vegetables', type: 'VEGAN' },
  { name: 'Fresh Bread Loaves', cat: 'Bakery', type: 'VEGETARIAN' },
  { name: 'Butter Croissants', cat: 'Bakery', type: 'VEGETARIAN' },
  { name: 'Packaged Snack Boxes', cat: 'Packaged Food', type: 'VEGETARIAN' },
  { name: 'Milk Packets', cat: 'Dairy', type: 'VEGETARIAN' },
  { name: 'Paneer Butter Masala', cat: 'Cooked Meals', type: 'VEGETARIAN' },
  { name: 'Chapati & Dal', cat: 'Cooked Meals', type: 'VEGETARIAN' },
  { name: 'Fruit Juice Bottles', cat: 'Beverages', type: 'VEGAN' },
  { name: 'Curd Rice', cat: 'Rice & Grains', type: 'VEGETARIAN' },
  { name: 'Egg Fried Rice', cat: 'Cooked Meals', type: 'NON_VEGETARIAN' },
  { name: 'Wedding Feast Leftovers', cat: 'Cooked Meals', type: 'VEGETARIAN' },
  { name: 'Banana & Apple Crates', cat: 'Fruits', type: 'VEGAN' },
  { name: 'Sandwiches Platter', cat: 'Bakery', type: 'VEGETARIAN' },
];

const units = ['KG', 'PLATES', 'PACKETS', 'BOXES', 'LITERS'];

function randomBetween(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function daysFromNow(days, hours = 0) { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(d.getHours() + hours); return d; }

async function main() {
  console.log('Seeding FoodLink database...');

  await prisma.statusHistory.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.foodRequest.deleteMany();
  await prisma.foodDonation.deleteMany();
  await prisma.foodCategory.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = await prisma.user.create({
    data: { name: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase(), password: adminHash, role: 'ADMIN', status: 'ACTIVE' },
  });
  console.log(`Created admin: ${admin.email}`);

  const demoHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const donorUsers = [];
  for (const d of donors) {
    const u = await prisma.user.create({
      data: { ...d, email: d.email.toLowerCase(), password: demoHash, role: 'DONOR', status: 'ACTIVE' },
    });
    donorUsers.push(u);
  }

  const ngoUsers = [];
  for (const n of ngos) {
    const u = await prisma.user.create({
      data: { ...n, email: n.email.toLowerCase(), password: demoHash, role: 'NGO', status: 'ACTIVE' },
    });
    ngoUsers.push(u);
  }
  console.log(`Created ${donorUsers.length} donors and ${ngoUsers.length} NGOs`);

  const categoryRecords = {};
  for (const name of categories) {
    const c = await prisma.foodCategory.create({ data: { name } });
    categoryRecords[name] = c;
  }
  console.log(`Created ${categories.length} categories`);

  const donations = [];
  for (let i = 0; i < 18; i += 1) {
    const food = foodNames[i % foodNames.length];
    const donor = donorUsers[i % donorUsers.length];
    const category = categoryRecords[food.cat];
    const quantity = randomBetween(5, 60);
    const preparedAt = daysFromNow(0, -randomBetween(1, 6));
    // Most donations expire in the future (available); a couple in the past (expired) for demo.
    const isExpired = i === 16 || i === 17;
    const expiresAt = isExpired ? daysFromNow(-1) : daysFromNow(randomBetween(1, 4));

    const donation = await prisma.foodDonation.create({
      data: {
        donorId: donor.id,
        categoryId: category.id,
        foodName: food.name,
        description: `Surplus ${food.name.toLowerCase()} prepared in excess, still fresh and suitable for redistribution.`,
        quantity, originalQuantity: quantity,
        quantityUnit: units[randomBetween(0, units.length - 1)],
        foodType: food.type,
        preparedAt, expiresAt,
        pickupStart: daysFromNow(0, 1),
        pickupEnd: daysFromNow(0, 6),
        pickupAddress: donor.address,
        city: donor.city,
        imageUrl: null,
        notes: 'Please bring your own containers for pickup.',
        status: isExpired ? 'EXPIRED' : 'AVAILABLE',
      },
    });
    donations.push(donation);
  }
  console.log(`Created ${donations.length} food donations`);

  // Create a realistic mix of requests across statuses
  const requestPlans = [
    { donationIdx: 0, ngoIdx: 0, status: 'PENDING' },
    { donationIdx: 1, ngoIdx: 1, status: 'PENDING' },
    { donationIdx: 2, ngoIdx: 2, status: 'APPROVED' },
    { donationIdx: 3, ngoIdx: 3, status: 'READY_FOR_PICKUP' },
    { donationIdx: 4, ngoIdx: 4, status: 'COMPLETED' },
    { donationIdx: 5, ngoIdx: 0, status: 'COMPLETED' },
    { donationIdx: 6, ngoIdx: 1, status: 'REJECTED' },
    { donationIdx: 7, ngoIdx: 2, status: 'CANCELLED' },
    { donationIdx: 8, ngoIdx: 3, status: 'PENDING' },
    { donationIdx: 9, ngoIdx: 4, status: 'APPROVED' },
  ];

  for (const plan of requestPlans) {
    const donation = donations[plan.donationIdx];
    const ngo = ngoUsers[plan.ngoIdx];
    const requestedQuantity = Math.min(donation.originalQuantity, randomBetween(2, 10));

    const request = await prisma.foodRequest.create({
      data: {
        ngoId: ngo.id,
        donationId: donation.id,
        requestedQuantity,
        beneficiaries: randomBetween(10, 100),
        purpose: 'Community meal distribution for underprivileged families.',
        preferredPickupTime: daysFromNow(0, 2),
        message: 'Thank you for supporting our cause.',
        status: plan.status,
      },
    });

    await prisma.statusHistory.create({
      data: { requestId: request.id, changedById: ngo.id, fromStatus: null, toStatus: 'PENDING' },
    });
    if (plan.status !== 'PENDING') {
      await prisma.statusHistory.create({
        data: { requestId: request.id, changedById: donation.donorId, fromStatus: 'PENDING', toStatus: plan.status },
      });
    }

    if (['APPROVED', 'READY_FOR_PICKUP', 'COMPLETED'].includes(plan.status)) {
      const remaining = Math.max(donation.quantity - requestedQuantity, 0);
      await prisma.foodDonation.update({
        where: { id: donation.id },
        data: { quantity: remaining, status: plan.status === 'COMPLETED' && remaining <= 0 ? 'COMPLETED' : remaining <= 0 ? 'UNAVAILABLE' : 'AVAILABLE' },
      });
    }

    await prisma.notification.create({
      data: {
        userId: donation.donorId,
        title: 'New request received',
        message: `${ngo.name} requested your donation "${donation.foodName}".`,
        read: plan.status !== 'PENDING',
      },
    });
    if (plan.status === 'APPROVED' || plan.status === 'READY_FOR_PICKUP' || plan.status === 'COMPLETED') {
      await prisma.notification.create({
        data: { userId: ngo.id, title: 'Request approved', message: 'Your food request has been approved.', read: plan.status === 'COMPLETED' },
      });
    }
  }
  console.log(`Created ${requestPlans.length} food requests with notifications`);

  console.log('\nSeeding complete!\n');
  console.log('Demo credentials:');
  console.log(`  Admin:  ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  Donor:  donor1@foodlink.org / ${DEMO_PASSWORD}`);
  console.log(`  NGO:    ngo1@foodlink.org / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
