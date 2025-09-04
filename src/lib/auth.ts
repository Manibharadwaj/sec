import { PrismaClient } from '@prisma/client';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const authOptions = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { teacher: true, student: true, admin: true },
        });

        if (!user) return null;

        // ✅ Check approval based on role
        let isApproved = false;
        switch (user.role) {
          case "ADMIN":
            // For admin, you can use 'approved' or status logic
            isApproved = user.admin !== null; // admin row exists
            break;
          case "TEACHER":
            isApproved = user.teacher?.status === "ACTIVE";
            break;
          case "STUDENT":
            isApproved = user.student?.status === "APPROVED";
            break;
          default:
            isApproved = false;
        }

        if (!isApproved) return null;

        // ✅ Compare password
        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};