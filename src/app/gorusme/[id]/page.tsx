'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import DailyIframe from '@daily-co/daily-js';

/**
 * Görüntülü ön görüşme ekranı.
 * Oda bilgisi ve token sunucudan alınır; bu sayfada hiçbir API anahtarı yoktur.
 * Veli gözlemci bandı, görüşmede veli bulunduğunda gösterilir.
 */
export default function GorusmeSayfasi() {
  const { id } = useParams<{ id: string }>();
  const kapsayici = useRef<HTMLDivElement>(null);
  const [durum, setDurum] = useState<'hazir' | 'baglaniyor' | 'hata'>('hazir');
  const [hata, setHata] = useState<string | null>(null);
  const [veliBandi] = useState('adayın babası');
  const frameRef = useRef<ReturnType<typeof DailyIframe.createFrame> | null>(null);

  useEffect(() => {
    return () => {
      frameRef.current?.destroy();
      frameRef.current = null;
    };
  }, []);

  async function katil() {
    setDurum('baglaniyor');
    setHata(null);
    try {
      const yanit = await fetch('/api/video/room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gorusmeId: id,
          planlananAt: new Date(Date.now() + 5 * 60_000).toISOString(),
          sureDakika: 30
        })
      });
      if (!yanit.ok) throw new Error('Oda oluşturulamadı');
      const { url, token } = (await yanit.json()) as { url: string; token: string };

      if (!kapsayici.current) return;
      frameRef.current?.destroy();
      const frame = DailyIframe.createFrame(kapsayici.current, {
        iframeStyle: { width: '100%', height: '100%', border: '0', borderRadius: '16px' },
        showLeaveButton: true,
        showFullscreenButton: false
      });
      frameRef.current = frame;
      await frame.join({ url, token });
      setDurum('hazir');
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Bilinmeyen hata');
      setDurum('hata');
    }
  }

  return (
    <section className="mx-auto max-w-4xl space-y-4 p-4">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        Bu görüşme İslami usullere uygunluk ve güvenlik amacıyla {veliBandi} gözlemci erişimine açıktır.
      </div>

      <div ref={kapsayici} className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-900" />

      {hata && <p className="text-sm text-red-700">{hata}</p>}

      <button
        onClick={katil}
        disabled={durum === 'baglaniyor'}
        className="w-full rounded-xl bg-[#0F5132] py-3 font-semibold text-white disabled:opacity-50"
      >
        {durum === 'baglaniyor' ? 'Bağlanılıyor…' : 'Görüşmeye Katıl'}
      </button>
    </section>
  );
}
