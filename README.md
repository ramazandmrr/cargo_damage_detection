# 📦 Kargo Hata Tespiti

Yapay zeka destekli kargo kutusu hasar tespit sistemi. YOLOv8 modeli (`best.pt`) ile hasarlı kutuları tespit eder.

---

## 📁 Proje Yapısı

```
kargo_hata_tespiti/
├── app.py                  # Ana Flask uygulaması
├── requirements.txt        # Python bağımlılıkları
├── render.yaml             # Render.com deploy ayarları
├── .gitignore
├── best.pt                 # YOLOv8 model dosyası (buraya koy, git'e ekleme)
├── static/
│   ├── css/main.css
│   └── js/main.js
└── templates/
    ├── base.html
    ├── index.html
    ├── result.html
    └── action.html
```

---

## 🚀 Yerel Kurulum

```bash
pip install -r requirements.txt
# best.pt dosyasını proje köküne koy
python app.py
# → http://localhost:5000
```

> `best.pt` yoksa uygulama otomatik **Demo Mod**'a geçer.

---

## ☁️ Render.com'a Deploy

### 1. GitHub'a yükle
```bash
git init
git add .
git commit -m "init"
git remote add origin https://github.com/KULLANICI/REPO.git
git push -u origin main
```

> ⚠️ `best.pt` dosyasını `.gitignore`'da tutuyoruz (büyük dosya).
> Render'a modeli yüklemek için aşağıdaki yöntemi kullan:

### 2. best.pt'yi Render'a yükleme
**Seçenek A — Build script ile indirme (önerilen):**
`render.yaml` içindeki `buildCommand`'ı şöyle güncelle:
```yaml
buildCommand: pip install -r requirements.txt && wget -O best.pt "MODELINIZIN_URL"
```

**Seçenek B — Repo'ya ekle (100MB altındaysa):**
`.gitignore`'dan `*.pt` satırını sil, modeli commit'e ekle.

### 3. Render'da servis oluştur
- dashboard.render.com → **New Web Service**
- GitHub reposunu bağla
- `render.yaml` otomatik okunur
- **Environment Variables** bölümünden `SECRET_KEY` ekle (rastgele string)
- Deploy!

---

## ⚙️ Önemli Notlar

| Konu | Detay |
|------|-------|
| Upload klasörü | `/tmp/uploads` (Render'da kalıcı disk yok, görseller restart'ta silinir) |
| Workers | 1 worker (YOLOv26 RAM yoğun, Free tier için yeterli) |
| Timeout | 120s (büyük görsellerde model yavaş olabilir) |
| Model sınıfı | Tek sınıf: **Hasarlı Kutu** |
