DC Feeder Uygulaması

Bu proje, web tabanlı bir içerik bildirim sistemidir. Node.js ve Vite ile geliştirilmiş frontend arayüzü ve Express.js tabanlı bir API sunucusu içerir.

Kurulum:

1.Otomatik:
   - setup.bat dosyasına çift tıklayın.
   - Node.js kurulu değilse indirir ve kurar.
   - Bağımlılıkları indirir.
   - Geliştirme sunucusunu başlatır.

Alternatif olarak manuel:
> npm install
> npm run dev

Çalıştırma:
  - autostart.bat dosyasına çift tıklayın.



Özellikler:
- pnpm veya npm ile hızlı kurulum desteği
- Otomatik başlatma (autostart.bat)
- RSS veya özel kaynaklardan veri çekme (feedChecker.js)
- Bildirim önizleme modülü (status-preview.md, notification-preview.md)
- JWT doğrulama içeren kullanıcı yönetimi

Proje Yapısı:
├── api/                   => Express.js backend
│   ├── routes/            => API rotaları (auth, user, file, template)
│   ├── utils/             => Yardımcı fonksiyonlar (RSS kontrol, dosya işlemleri)
│   └── server.js          => API sunucusu
├── index.html             => Ana HTML
├── vite.config.js         => Vite yapılandırması
├── package.json           => Bağımlılıklar ve scriptler
├── setup.bat              => Otomatik kurulum
├── autostart.bat          => Hızlı başlatma
├── pnpm-lock.yaml         => pnpm kilit dosyası
├── package-lock.json      => npm kilit dosyası
├── README.md              => Markdown açıklama
└── README.txt             => Bu dosya



Lisans:
Bu proje özel kullanım içindir.
