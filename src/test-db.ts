import { PrismaClient } from './generated/prisma'

const prisma = new PrismaClient()

async function main() {
  // Check if the user already exists by email
  const existingUser = await prisma.user.findUnique({
    where: {
      email: 'mani@example.com',
    },
  })

  if (existingUser) {
    console.log('ℹ️ User already exists:', existingUser)
  } else {
    const newUser = await prisma.user.create({
      data: {
        name: 'Mani Bharadwaj',
        email: 'mani@example.com',
      },
    })
    console.log('✅ New user created:', newUser)
  }

  // Fetch all users
  const allUsers = await prisma.user.findMany()
  console.log('📦 All users:', allUsers)
}

main()
  .catch((e) => {
    console.error('❌ Error occurred:', e)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })