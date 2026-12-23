# Salıncak • Hibrit 0.7

Codex'in çevrimdışı pilotu 0.4 üzerine Gemini desteği eklenmiş sürüm. Yalnızca kurgusal eğitim vakaları içindir. Uzman değerlendirmesinden geçmedi. Canlı Salıncak sitesinden bağımsızdır.

## Kullanım
Site: https://ahmetaliaskar.github.io/salincak-hibrit/

1. `Salincak-Hibrit.html` dosyasını tarayıcıda açın. Sağ üstteki **Gemini** düğmesinden anahtarı girin.
2. Notları yazın. **Yorum taslağı hazırla > Gemini ile taslak hazırla** deyin.
3. Her yorumu altındaki dayanak cümleleriyle karşılaştırın, düzeltin, uygun olanları işaretleyip rapora ekleyin.

**Türkçeyi düzelt > Gemini ile düzelt** kısa notu düzgün cümleye çevirir. Anahtar yoksa kurallı taslak ve diğer bölümler çalışır.

## İş bölümü
- Gemini (`ai.js`): notu okur, yorum, alternatif açıklama, soru ve dil önerisi üretir, güvenlik kuşkusu bildirir.
- Kod: kayıt kimliklerini denetler, tanı, kaynak, tedavi sıklığı ve notta olmayan alıntı içeren önerileri eler. Notta olmayan sayı, duygu ve kesin dili işaretler. Ölçüm farkını ve hedef sayılarını hesaplar.
- Kullanıcı: neyin rapora gireceğini seçer. Not değişirse onaylı yorum çıktıdan düşer.

Bu denetimler yorumun klinik olarak doğru olduğunu göstermez. Güvenlik listesi ve Gemini uyarısı birlikte çalışır, ikisi de kaçırabilir.

## Kitaplık
- 287 gözlem kartı, 525 örnek cümle, 72 kaynak notu (`data/base.txt`, `data/extra.txt`, `data/refs.json`, `data/refs-ek.json`). 200 kart tasarım önerisidir.
- Kalan 87 kartın 125 cümlesi 16 ergoterapi yayınından çevrildi (`data/rapor-kartlari.txt`, `data/rapor-kaynaklari.json`). Her cümlenin yanında rapordaki özgün ifade durur. Bir kaynak (ILOTA) kurgusal eğitim olgusudur. Kartların hiçbiri uzman onayından geçmedi.
- 2.631 PubMed kaydı (`data/yayinlar.json`). `python3 tools/yayin-topla.py` listeyi yeniler, geri çekilmiş yayınları çıkarır.
- Özetler saklanmaz. **Özeti oku** düğmesi PubMed'e yalnızca makale numarasını gönderir.

## Gizlilik
Yaş, öncelik, ortam, araçlar, güçlü yönler, önceki durum, öykü ve gözlem Google'a gider. Vaka kodu ve tarih gitmez. Anahtar yalnızca tarayıcıda, şifrelenmeden saklanır.

## Geliştirme
`python3 build.py` HTML dosyasını ve yayınlanan `docs/index.html` kopyasını üretir. `./test.sh` birim ve tarayıcı testlerini aynı anda çalıştırır. Testler sahte Gemini yanıtı kullanır.
