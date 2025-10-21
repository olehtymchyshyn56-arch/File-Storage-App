import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      displayName: 'Test User',
      photoUrl: 'https://via.placeholder.com/150',
      googleId: 'test-google-id-123',
    },
  });

  console.log('Test user created:', testUser.email);

  const rootFolder = await prisma.folder.upsert({
    where: { id: 'root-folder-id' },
    update: {},
    create: {
      id: 'root-folder-id',
      name: 'Root Folder',
      ownerId: testUser.id,
      isPublic: false,
    },
  });

  console.log('Root folder created:', rootFolder.name);

  const testFolder = await prisma.folder.create({
    data: {
      name: 'Documents',
      ownerId: testUser.id,
      parentId: rootFolder.id,
      isPublic: false,
    },
  });

  console.log('Test folder created:', testFolder.name);

  console.log('Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error during database seeding:', e);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
