# 📦 Kargo Hata Tespiti

Yapay zeka destekli kargo kutusu hasar tespit sistemi. YOLOv26 modeli (`best.pt`) ile hasarlı kutuları tespit eder.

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

