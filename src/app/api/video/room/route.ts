import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { oturumKullanicisi } from '@/lib/session';
import { odaOlustur, katilimTokeni } from '@/lib/daily';

const Istek = z.object({
  gorusmeId: z.string().min(1),
  planlananAt: z.string().datetime(),
  sureDakika: z.number().int().min(15).max(60).default(30)
});

/**
 * POST /api/video/room
 * Görüşme için oda oluşturur (taraflardan biri çağırır) ve kendi tokenını döndürür.
 * Yalnızca görüşmenin iki tarafı oda oluşturabilir.
 */
export async function POST(req: Request) {
  const kullanici = await oturumKullanicisi();
  if (!kullanici) return NextResponse.json({ hata: 'Oturum gerekli' }, { status: 401 });

  const govde = Istek.safeParse(await req.json().catch(() => null));
  if (!govde.success) return NextResponse.json({ hata: 'Geçersiz istek' }, { status: 400 });

  const gorusme = await db.gorusme.findUnique({ where: { id: govde.data.gorusmeId } });
  const taraf = gorusme && [gorusme.kullaniciAId, gorusme.kullaniciBId].includes(kullanici.id);
  if (!gorusme || !taraf) return NextResponse.json({ hata: 'Yetkisiz' }, { status: 403 });

  const planlanan = new Date(govde.data.planlananAt);
  const bitis = new Date(planlanan.getTime() + (govde.data.sureDakika + 15) * 60_000);
  const bitisUnix = Math.floor(bitis.getTime() / 1000);

  const odaAdi = `mv-${gorusme.id}-${planlanan.getTime()}`;
  const oda = await odaOlustur(odaAdi, bitisUnix);

  await db.videoOturum.create({
    data: {
      gorusmeId: gorusme.id,
      dailyOdaAdi: oda.name,
      planlananAt: planlanan,
      sureDakika: govde.data.sureDakika,
      olusturanId: kullanici.id
    }
  });

  const token = await katilimTokeni(oda.name, kullanici.ad, 'katilimci', bitisUnix);
  await db.denetimKaydi.create({
    data: { kullaniciId: kullanici.id, eylem: 'video.oda', detay: { gorusmeId: gorusme.id, oda: oda.name } }
  });

  return NextResponse.json({ odaAdi: oda.name, url: oda.url, token });
}
