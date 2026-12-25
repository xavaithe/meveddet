import { PrismaClient } from '@prisma/client';

/**
 * Next.js geliştirme sunucusunda hot reload sırasında birden fazla
 * PrismaClient örneği açılmasını önlemek için global önbellek kullanılır.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'] });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
