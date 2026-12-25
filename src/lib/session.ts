import { cookies } from 'next/headers';
import { db } from './db';

/**
 * GEÇİCİ oturum katmanı.
 * Gerçek sürümde: telefon OTP doğrulamasından sonra imzalı, HttpOnly bir
 * oturum çerezi (ör. iron-session veya jose ile JWT) üretilmelidir.
 * Bu iskelet yalnızca çerezdeki kullanıcı kimliğini okur; üretimde KULLANMAYIN.
 */
export async function oturumKullanicisi() {
  const jar = await cookies();
  const uid = jar.get('mv_uid')?.value;
  if (!uid) return null;
  return db.user.findUnique({ where: { id: uid }, include: { veli: true } });
}
