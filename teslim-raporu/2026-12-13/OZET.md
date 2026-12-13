# Görev 2 teslim özeti — 13 Aralık 2026

## Görev 3 — Yayın öncesi düzeltmeler

- Admin düzeni masaüstünde 240 px sabit/sticky sol menü ve aynı satırda düzenleme alanı olarak düzeltildi; mobilde menü yatay kaydırmalı sekme şeridine dönüştü. `Canlı Sayfa Düzenleyici`, `Gelişmiş > Sayfa tasarımcısı` altında tutuldu; eksik kurumsal bilgiler uyarısı tek satırlık kapatılabilir şerit oldu.
- `/dernek` sırası `hero → Yönetim/Denetim Kurulu → Genel Kurul Toplantılarımız → diğer bölümler` olacak şekilde düzenlendi.
- `live-pages.json` içindeki eski Genel Kurul sekmesi idempotent normalize/göç ile tek toplantı kaydına çevrildi: `1. İLK OLAĞAN GENEL KURUL TOPLANTIMIZ` ve müdürün yüklediği görsel korundu. Eski blok ve tamamen şablon bloklar herkese açık görünümden gizlendi, admin silme akışında bırakıldı; ilk admin kaydı göçü kalıcılaştırıyor.
- Canlı anlık görüntüleri yerel depoya alan `scripts/canli-anlik-yukle.mjs` eklendi. `data/store.json` için `data/store.json.bak-2026-12-13` yedeği alındı; canlı veriyle yerel deneme ve admin kaydetme sonrası dosya yedekten geri kondu.
- Galeri, faaliyetler ve ayarlar anlık görüntülerinin yeni modele kayıpsız okunduğu; iki ardışık okumada çift kayıt oluşmadığı doğrulandı.
- Görev 3 ekran kanıtları `teslim-raporu/2026-12-13/canli-veri/` altında alındı: `/dernek`, `/faaliyetler`, ilk faaliyet detayı, galeri sekmelerinin tamamı ve admin Derneğimiz/Genel Kurul/Faaliyetler/Galeri ekranları 1440/375 px.

## Yapılan değişiklikler

- Müdür istekleri tamamlandı: yönetim/denetim kurulu dört grupta (asil/yedek) fotoğraflı kartlar olarak Derneğimiz sayfasının üstüne alındı; genel kurul toplantıları, elle yazılan kurul listeleri, görsel ve PDF belgeleri eklendi.
- Faaliyet kayıtlarında çoklu fotoğraf, kapak seçimi ve sıralama akışı korundu ve doğrulandı. Galeri sekmelerinde `Tümü` sona alındı; Köyümüzden Kareler, Dernek Resimleri ve Faaliyet Resimleri akışları düzenlendi; faaliyet albümü sayıları iki kez sayılmıyor.
- Admin paneli görev odaklı sol menüye geçirildi: Ana Sayfa, Derneğimiz, Genel Kurul, Faaliyetler, Duyurular, Galeri, Taziye, Bağış ve İletişim, Menü, Ayarlar. Sayfa tasarımcısı ile Kullanıcılar ve kayıtlar Gelişmiş altında erişilebilir kaldı.
- Kurul fotoğrafları ve genel kurul fotoğraf/PDF belgeleri için ortak sürükle-bırak, çoklu seçim, ilerleme, önizleme ve silme bileşeni eklendi. Kaydetme bildirimi, sade hata bildirimi, kaydedilmemiş değişiklik uyarısı ve her bölümde ilgili `Sitede gör` erişimi sağlandı.
- Eski veri şekilleri için normalize/göç uyumluluğu eklendi: eski posts, condolences, gallery, board, assemblies ve menu/navigation alanları yeni modele kayıpsız okunuyor.
- Geliştirme CSP'si React/Next geliştirme çalışma zamanı ile uyumlu hale getirildi; production CSP'de `unsafe-eval` yok.
- Mobil admin grid taşması düzeltildi; kırmızı-beyaz kimlik, büyük okunaklı butonlar ve sade kart düzeni korundu.

## Müdür için 1 sayfalık kullanım notu

1. `/admin` → soldan yapılacak işi seçin. Her ekranda üstte açıklama ve büyük `Ekle` düğmesi vardır.
2. **Derneğimiz:** `Üye Ekle` → ad, kurul grubu, görev ve fotoğrafı girin → üye kartındaki yukarı/aşağı oklarla sırayı değiştirin → `Tüm Ayarları Kaydet`.
3. **Genel Kurul:** `Toplantı Ekle` → başlık/tarih ve dört kurul listesini (her isim ayrı satır) yazın → fotoğraf veya PDF'yi sürükleyin/seçin → toplantıyı oklarla sıralayın → `Toplantıları Kaydet`.
4. **Faaliyetler:** `Ekle` → Faaliyet Raporu seçin → başlık/özet/içeriği yazın → çoklu fotoğraf seçin → kartlarda `Kapak yap` ve oklarla düzenleyin → `Kaydet ve Yayınla`.
5. **Galeri:** yeni albüm adı ve kapak tanımlayın. Fotoğraf atamak için tekil fotoğraf formunda başlık, kategori/albüm ve dosyayı seçip `Galeriye Ekle` deyin; çoklu yükleme alanı da aynı ekrandadır.
6. **Menü:** menü kartlarında yukarı/aşağı okları kullanın → `Menü ve Alt Bilgi Ayarlarını Kaydet`.
7. Her ekranda `Sitede gör`/`Siteyi Görüntüle` ile sonucu açabilirsiniz. `Kaydedildi` bildirimi gelmeden sayfadan çıkmayın; `Kaydedilmedi` rozeti varken çıkışta tarayıcı uyarısını dikkate alın.

## Doğrulama

- `npm run lint` ✅
- `npm run build` ✅ — Next.js 16.4.6 / Turbopack
- `npm test` ✅ — 140/140 test geçti.
- Genel sayfalar: 17 rota × 1440 ve 375 px = 34 ekran görüntüsü.
- Admin: 12 ekran × 1440 ve 375 px = 24 ekran görüntüsü.
- Toplam 58 ekran görüntüsü `teslim-raporu/2026-12-13/genel/` ve `admin/` altında.
- Playwright taramasında tüm ekranlarda yatay taşma, kırık görsel, bilinen yer tutucu, konsol hatası ve sayfa hatası bulunmadı.
- Admin senaryoları UI üzerinden denendi: kurul fotoğrafı/sıralama, genel kurul görsel+PDF+liste, 5 fotoğraflı faaliyet, albüm/kategoriye fotoğraf atama ve menü sıralama. Senaryo kayıtları teslim verisine bırakılmadı.

## Bilinen kısıtlar

- Bu çalışma yerel dalda yapıldı; `main` dalına geçilmedi, merge/push ve Vercel deploy yapılmadı.
- Gerçek canlı veritabanı/Blob hesabına bağlantı üzerinden deploy sonrası kabul testi yapılmadı; yerel dosya katmanı ve mevcut uygulama API'leri doğrulandı.
- `npm test` kendi geçici test anahtarını kullandığı için yerel şifreli güvenlik dosyasında geçici anahtar uyumsuzluğu uyarısı üretebiliyor. Test sonrası dosya mevcut ortam anahtarıyla geri şifrelendi, admin girişiyle doğrulandı; `!KORUMA-SILINMEZ/` klasörüne dokunulmadı.

## Görev 4 — Son düzeltmeler

- `/dernek` ve diğer sayfa hero'larında yinelenen faaliyet fotoğrafı/logo listesi kaldırıldı. Faaliyetler sayfasında yalnız kapak dışındaki ek fotoğraflar gösteriliyor; yalnız kapak varsa liste çıkmıyor.
- `/faaliyetler` sayfasındaki dört faaliyet otomatik olarak **Faaliyet Resimleri** albümüne dönüştürülüyor. Albüm adları düzgün başlık biçiminde; faaliyet albümünde kapak ve tüm faaliyet fotoğrafları açılıyor, yeni fotoğraf eklenince türetilmiş albüm güncelleniyor.
- Canlı verideki 12 `/api/media` yüklemesi normalize edildi: 3 kayıt **Dernek Resimleri**, 9 WhatsApp etkinlik fotoğrafı **Diğer Faaliyet Fotoğrafları** albümü altında **Faaliyet Resimleri** oldu. Boş kategori alanları albümden idempotent biçimde tamamlanıyor; açık admin seçimleri korunuyor. Commons/katalog köy manzaraları **Köyümüzden Kareler** altında kaldı.
- Admin **Galeri** ekranında her fotoğrafın kategori ve albümü tek tıkla açılır listelerden değiştirilebilir hale getirildi.
- `sdfdsfdf / snfjkdsnfjds` deneme kartı silinmedi. Admin `Gelişmiş > Sayfa tasarımcısı > Derneğimiz` ekranında kartların düzenleme ve silme akışı doğrulandı. **Müdürün silmesi gereken deneme kartı:** `sdfdsfdsf / snfjkdsnfjds`.
- Görev 4 canlı veri kanıtları `teslim-raporu/2026-12-13/canli-veri-2/` altında alındı. `data/store.json` canlı deneme sonrasında yedeğinden geri kondu.

