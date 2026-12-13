# Görev: Dernek müdürünün video istekleri (13 Aralık 2026)

Proje: Büyük Akören Köyü Derneği sitesi (Next.js 16, bu klasör). Canlı: Vercel, GitHub `bagcabey/buyukakoren` main dalı.
ÖNCE `AGENTS.md` oku (Next 16 farklı; `node_modules/next/dist/docs/` kılavuzu).
Canlı içerik veritabanında / Blob'da duruyor (bkz. `src/lib/store.ts`, `src/lib/db.ts`). Müdürün yüklediği mevcut içerik (genel kurul kaydı, faaliyetler, galeri fotoğrafları) KAYBOLMAYACAK. Şema değişirse eski veriyi okuyup yeni şekle çeviren geriye uyumlu normalize/göç kodu yaz.

Müdür bunları admin panelinden kendisi düzenleyebilmeli. Teknik terim yok, sade Türkçe etiketler (mevcut admin dili gibi).

## İstekler (videodan, müdürün sözleri)

1. **Üst menü sırası:** Ana Sayfa, Derneğimiz, Faaliyetler, Soyumuz, Köyümüz, Duyurular, Galeri, Taziye, Bağış, İletişim.
   Varsayılanı bu yap; menü veritabanında saklanıyorsa canlıdaki kayıtlı menüye de bu sırayı uygula (göç). Mobil menü/alt menü de aynı sırayı izlesin.

2. **Derneğimiz sayfası – Yönetim en üstte:**
   - Sayfanın en altındaki "Yönetim Kurulu" bölümü, giriş (hero/tanıtım) bölümünün hemen altına taşınsın.
   - Dört grup: **Yönetim Kurulu (Asil)**, **Yönetim Kurulu (Yedek)**, **Denetim Kurulu (Asil)**, **Denetim Kurulu (Yedek)**.
   - Her kişi: ad soyad, görev (Başkan, Sayman vb., isteğe bağlı), fotoğraf (isteğe bağlı; yoksa baş harf rozeti).
   - Kişiler kart olarak yan yana dizilsin (masaüstünde 3-4 sütun, mobilde 2).
   - Admin'de kişi ekle / sil / sırala / fotoğraf yükle. Mevcut tek kişi (Mustafa Talip Çetiner?) kaybolmasın, uygun gruba taşınsın.

3. **Genel Kurul Toplantılarımız:**
   - Tek ana başlık "Genel Kurul Toplantılarımız"; altında toplantılar sırayla (1. Olağan Genel Kurul, 2., 3. ...). Admin yeni toplantı ekleyebilsin, sırayı değiştirebilsin.
   - Her toplantıda: başlık, tarih, açıklama metni, o toplantıda seçilen Yönetim Kurulu asil/yedek ve Denetim Kurulu asil/yedek isim listeleri (elle yazılır, yan yana listelenir), belgeler.
   - **Belgeler:** fotoğraf veya PDF yüklenebilsin. Fotoğraf sayfada BÜYÜK ve KIRPILMADAN (tam sayfa görünür, `object-contain`, tıklayınca tam ekran) görünsün; şu an alt kısmı kesiliyor, bu düzelecek. PDF indirmeye gerek kalmadan sayfada gömülü açılsın (iframe/embed görüntüleyici + "Yeni sekmede aç" bağlantısı). Birden çok belge yüklenebilsin.
   - Mevcut kayıttaki yer tutucu metinler ("Birinci Sekme İçerik Başlığı", "Bu sekmeye ait detaylı açıklama metnini...", "2. Sekme Başlığı", "Özel Bilgi Sekmeleri" vb.) canlıda görünmesin: boş/yer tutucu sekmeler gizlensin; müdürün yüklediği görsel korunsun.

4. **Faaliyetler:** Her faaliyete ÇOKLU fotoğraf eklenebilsin (şu an tek fotoğraf yüklenebiliyor). Admin'de toplu yükleme (mevcut `BatchGalleryUploader` benzeri), silme, sıralama, kapak seçme. Faaliyet sayfasında kapak + altında fotoğraf ızgarası, tıklayınca büyük görüntü (mevcut `GalleryLightbox`).

5. **Galeri:**
   - "Tümü" sekmesi en sona alınsın (ilk açılışta seçili gelmesin; ilk sekme seçili gelsin).
   - Kategoriler: **Köyümüzden Kareler** (yalnız köy fotoğrafları), **Dernek Resimleri** (yeni: bina, dernek çalışmaları), **Faaliyet Resimleri**. Mevcut diğer kategoriler (ör. Sivas Tarih ve Kültür) ve fotoğraflar silinmesin, sekme olarak kalsın.
   - **Faaliyet Resimleri albüm şeklinde:** Bu sekmede önce albüm kartları görünür (ör. "Fidan Dikme", "Ankara'daki Toplantı", "Kayseri'deki Toplantı", "İstanbul İftar", "Çocuk Gezisi"). Albüme tıklayınca yalnız o albümün fotoğrafları açılır. Albümleri admin tanımlar (ad, kapak). Faaliyetlere eklenen fotoğraflar o faaliyetin albümünde otomatik görünsün (faaliyet = albüm); ayrıca galeriden fotoğrafı bir albüme atamak mümkün olsun.
   - Galeriye yüklerken admin kategori ve (Faaliyet Resimleri ise) albüm seçebilsin.

## Kabul kriterleri
- `npm run lint` ve `npm run build` hatasız; `npm test` (e2e) geçiyor ya da kırılan testler yeni davranışa göre güncellendi.
- Yerelde `npm run dev` ile: menü sırası doğru; Derneğimiz'de yönetim bölümü üstte, 4 grup kart halinde; genel kurulda fotoğraf kırpılmadan tam, PDF sayfada açılıyor; faaliyete 3+ fotoğraf eklenip görünüyor; galeride Tümü sonda, Faaliyet Resimleri albüm kartlarıyla açılıyor. Admin'den hepsi düzenlenebiliyor. Mobil (375px) düzen bozuk değil.
- Mevcut canlı veri kaybı yok (göç kodu eski şekli okuyor).
- Commit (Conventional Commits, Türkçe açıklama olabilir), `git push origin main`; Vercel üretim dağıtımı "Ready" olana kadar izle (`vercel` CLI veya `gh`), canlı adreste yukarıdaki maddeleri kontrol et.
- Bitince kısa liste: değişen dosyalar, admin'de her özelliğin nerede olduğu, canlı dağıtım adresi.
- Gizli değerleri (.env) koda/commit'e koyma. `!KORUMA-SILINMEZ/` klasörüne dokunma, commit'leme.
