# Meveddet · İskelet (Next.js + PostgreSQL 17 + Daily.co)

Huzur ve Muhabbetle Kurulan Yuvalar. İslami usullere uygun, veli gözetimli ciddi tanışma platformu.

Bu depo bir **iskelet**tir. Yayına almadan önce kimlik doğrulama ve aday ekranları tamamlanmalıdır (aşağıdaki "Yapılacaklar" bölümüne bakın).

## Yığın

- **Arayüz ve API:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Veritabanı:** PostgreSQL 17 (Railway servisi), Prisma ORM
- **Görüntülü görüşme:** Daily.co (gizli oda, kayıt kapalı, token tabanlı katılım)
- **Yayın:** GitHub → Railway (her push'ta otomatik deploy)

## Yerelde çalıştırma

```bash
cp .env.example .env          # değerleri doldurun
npm install
npx prisma migrate dev --name init
npm run dev                   # http://localhost:3000
```

## GitHub'a gönderme

```bash
git init
git add .
git commit -m "İskelet: Next.js, Prisma şeması, Daily entegrasyonu"
git branch -M main
git remote add origin git@github.com:<kullanici>/meveddet.git
git push -u origin main
```

## Railway kurulumu

1. **Yeni proje:** Railway'de *New Project → Deploy from GitHub repo* ve bu depoyu seçin.
2. **PostgreSQL 17:** *+ New → Database → PostgreSQL*. Servisin imaj sürümünün 17 olduğunu *Settings* bölümünde kontrol edin.
3. **Değişkenler** (uygulama servisinin *Variables* sekmesi):
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `DAILY_API_KEY` = Daily panelinden alınan anahtar
   - `SESSION_SECRET` = en az 32 karakterlik rastgele metin
   - `TCKN_HMAC_SECRET` = ayrı bir rastgele metin
4. **Build ve start:** Railway Nixpacks ile `npm run build` ve `npm start` komutlarını kullanır. Migrasyonu deploy öncesinde çalıştırmak için *Settings → Deploy → Pre-deploy command* alanına şunu yazın:
   `npx prisma migrate deploy`
5. **Alan adı:** *Settings → Networking → Generate Domain*.

> Not: Railway'de ücretsiz plan ve kullanım kotası değişebilir. Kurulumdan önce güncel fiyatları kontrol edin.

## Daily.co ayarları

- Daily panelinde **Recording** özelliğini kapalı tutun. Kod da kayıt açmıyor (`enable_recording: false`).
- Veli gözlemci için sunucu tarafında katılımcı izinlerini kısıtlamanız önerilir (`canSend` gibi). Bu iskelet yalnızca başlangıç mikrofon ve kamerasını kapatır; gerçek bir "yalnızca izleme" modu için Daily'nin katılımcı izin API'sini ekleyin.

## Güvenlik notları (önemli)

- **Oturum:** `src/lib/session.ts` geçici bir çerez okur. Yayından önce telefon OTP ile imzalı oturum (ör. `jose` ile JWT veya `iron-session`) eklenmelidir.
- **Kimlik doğrulama rozeti:** `User.dogrulama` alanı yalnızca gerçek bir NVİ/e-Devlet sonucuyla `DOGRULANDI` olmalıdır. Demo arayüzündeki rozetler gerçek doğrulama değildir.
- **TCKN:** Ham T.C. kimlik numarası veritabanına yazılmamalıdır. `tcKimlikOzeti` alanı yalnızca `TCKN_HMAC_SECRET` ile üretilen özeti tutar.
- **İletişim filtresi:** `src/lib/contact-filter.ts` sohbet mesajlarını denetler. Sunucu tarafında da çalıştırılmalıdır; istemci kontrolü tek başına yeterli değildir.
- **KVKK:** Görüşme kaydı, kişisel veri işleme aydınlatma metni ve açık rıza ekranları yayından önce hazırlanmalıdır.

## Yapılacaklar (sırayla)

1. OTP ile giriş ve imzalı oturum
2. Profil oluşturma, fotoğraf bulanıklığı ve veli kayıt formları (API + sayfalar)
3. Talep akışı (gönder / kabul / nazik ret) ve görüşme açma
4. Sohbet API'si (filtre sunucuda, `DenetimKaydi`'ne kayıt)
5. Görüşme planlama: iki taraf ve veli onayıyla saat seçimi
6. Veli gözlemci katılım tokeni ve yalnızca izleme izinleri
7. Mevcut `index.html` demosundaki arayüzün React bileşenlerine taşınması

## Dizin yapısı

```
prisma/schema.prisma          Veri modeli (PostgreSQL 17)
src/lib/db.ts                 Prisma istemcisi
src/lib/session.ts            Geçici oturum (üretimde değiştirilecek)
src/lib/contact-filter.ts     İletişim bilgisi filtresi (regex)
src/lib/daily.ts              Daily REST: oda ve token (yalnızca sunucu)
src/app/api/video/room/       Oda oluşturma ve katılım tokeni
src/app/gorusme/[id]/         Görüntülü görüşme ekranı
```
