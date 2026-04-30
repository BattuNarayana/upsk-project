import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const code = 'abc123';

  let link;

  // Insert with duplicate handling
  try {
    link = await prisma.link.create({
      data: {
        code,
        longUrl: 'https://example.com',
        createdBy: 'user1',
      },
    });

    console.log('Inserted:', link.code);
  } catch (e: any) {
    if (e.code === 'P2002') {
      console.log('Duplicate code detected, fetching existing record...');

      link = await prisma.link.findUnique({
        where: { code },
      });

      console.log('Using existing:', link?.code);
    } else {
      throw e;
    }
  }

  // Query (deterministic)
  const result = await prisma.link.findUnique({
    where: { code },
  });

  console.log('Selected:', result?.code);
  console.log('Matched long_url:', result?.longUrl);
}

main()
  .catch((err) => {
    console.error('Unexpected error:', err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });