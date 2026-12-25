/**
 * Daily.co REST entegrasyonu (yalnızca sunucu tarafı).
 * DAILY_API_KEY asla istemciye gönderilmez.
 * Dokümantasyon: https://docs.daily.co/reference/rest-api
 */

const API = 'https://api.daily.co/v1';

function anahtar(): string {
  const k = process.env.DAILY_API_KEY;
  if (!k) throw new Error('DAILY_API_KEY tanımlı değil');
  return k;
}

async function dailyIstek<T>(yol: string, govde: unknown, metot: 'POST' | 'GET' = 'POST'): Promise<T> {
  const yanit = await fetch(`${API}${yol}`, {
    method: metot,
    headers: {
      Authorization: `Bearer ${anahtar()}`,
      'Content-Type': 'application/json'
    },
    body: metot === 'POST' ? JSON.stringify(govde) : undefined,
    cache: 'no-store'
  });
  if (!yanit.ok) {
    const metin = await yanit.text();
    throw new Error(`Daily ${yanit.status}: ${metin}`);
  }
  return (await yanit.json()) as T;
}

/**
 * Gizli (private) bir oda oluşturur. Kayıt kapalıdır; Meveddet kayıt almaz.
 * exp: oda kapanma zamanı (Unix saniye).
 */
export async function odaOlustur(odaAdi: string, bitisUnix: number) {
  return dailyIstek<{ name: string; url: string }>('/rooms', {
    name: odaAdi,
    privacy: 'private',
    properties: {
      exp: bitisUnix,
      max_participants: 4, // aday + aday + veli(ler) için üst sınır
      enable_recording: false,
      enable_chat: false,
      eject_at_room_exp: true,
      enable_knocking: false
    }
  });
}

type Rol = 'katilimci' | 'gozlemci';

/**
 * Katılım tokenı üretir.
 * - katilimci: kamera ve mikrofon açık başlar.
 * - gozlemci (veli): kamera ve mikrofon kapalı başlar, oda sahibi değildir.
 *   Not: Gözlemcinin yalnızca izleyebilmesi için katılımcı izinlerinin
 *   (canSend) sunucu tarafında da kısıtlanması önerilir; bkz. README.
 */
export async function katilimTokeni(odaAdi: string, kullaniciAdi: string, rol: Rol, bitisUnix: number) {
  const gozlemci = rol === 'gozlemci';
  const sonuc = await dailyIstek<{ token: string }>('/meeting-tokens', {
    properties: {
      room_name: odaAdi,
      user_name: kullaniciAdi,
      is_owner: false,
      exp: bitisUnix,
      eject_at_token_exp: true,
      enable_recording: false,
      start_video_off: gozlemci,
      start_audio_off: gozlemci,
      enable_screenshare: !gozlemci
    }
  });
  return sonuc.token;
}
