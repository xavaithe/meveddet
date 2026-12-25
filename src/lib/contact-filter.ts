/**
 * Anti-flört / iletişim bilgisi filtresi.
 * Mesajlarda telefon, e-posta, harici bağlantı ve sosyal medya kullanıcı adlarını
 * tespit eder. Aile tanışması onaylanmadan bu bilgiler paylaşılamaz.
 *
 * Not: Bu filtre sohbet metni için geçerlidir. Görüntülü görüşmede ses/görüntü
 * üzerinden paylaşılan bilgiler yazılımla engellenemez; kurallar ve uyarılar
 * bu nedenle arayüzde ayrıca gösterilmelidir.
 */

const KURALLAR: { re: RegExp; etiket: string }[] = [
  { re: /(\+?90[\s-]?)?0?\s?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/, etiket: 'telefon numarası' },
  { re: /\b[\w.+-]+\s?@\s?[\w-]+(\.[\w-]+)+/i, etiket: 'e-posta adresi' },
  { re: /(https?:\/\/|www\.|\b[\w-]+\.(com|net|org|tr|io|co|me|app|link)\b)/i, etiket: 'harici bağlantı' },
  {
    re: /(@[\w.]{3,}|\b(insta(gram)?|ig|telegram|tg|whats\s?app|wp|snapchat|snap|facebook|tiktok|twitter)\b)/i,
    etiket: 'sosyal medya kullanıcı adı'
  }
];

export type FiltreSonucu = { izinli: true } | { izinli: false; etiket: string; mesaj: string };

export const AILE_UYARISI =
  'Aile tanışması onaylanmadan kişisel iletişim bilgisi paylaşılamaz.';

export function iletisimFiltrele(metin: string): FiltreSonucu {
  for (const kural of KURALLAR) {
    if (kural.re.test(metin)) {
      return { izinli: false, etiket: kural.etiket, mesaj: AILE_UYARISI };
    }
  }
  return { izinli: true };
}
