# ORBITA 3D · Pratinjau lokal

**Buka [Orbita-3D.html](Orbita-3D.html) di Chrome atau Edge**. Cukup satu berkas, tanpa instalasi. Semua tekstur, font, katalog, pustaka, dan tabel orbit sudah tertanam. Cuaca antariksa memerlukan internet. Lokasi otomatis bergantung pada dukungan dan izin peramban. Pilihan kota dan koordinat manual tetap bisa dipakai secara luring.

## Mengamati langit

1. Tekan **Jakarta** untuk memilih salah satu dari 18 kota atau mengetik koordinat. Contohnya, Yogyakarta berada di sekitar lintang −7,8° dan bujur 110,37°. Jam memakai zona perangkat. Pilihan lokasi berlaku selama halaman terbuka.
2. Seret langit ke segala arah dan gulir untuk memperbesar. Azimut dihitung dari utara menuju timur. Alt adalah ketinggian di atas cakrawala dan FOV menyatakan lebar bidang pandang. Tombol **R** memulihkan arah awal yang dipilih berdasarkan bintang terang di atas cakrawala.
3. Tekan **/** atau **Jelajahi langit**. Coba cari **Orion**, **Sirius** atau **HIP 32349**. Objek terpilih diikuti otomatis. Seret untuk melepaskan, tekan **Ikuti** untuk menguncinya lagi. Lanskap disembunyikan sementara jika objek yang dipilih dekat atau di bawah cakrawala.
4. Pilih bintang atau planet dan tekan **Jadwal**. Tekan salah satu peristiwa untuk menjeda waktu saat pusat objek melintasi cakrawala. Perhitungan memeriksa perubahan tanda ketinggian geometris setiap lima menit selama 24 jam ke depan, terbatas pada rentang simulasi. Lintasan sangat singkat di dekat kutub dapat terlewat. Refraksi, ketinggian lokasi, pegunungan dan cuaca tidak diperhitungkan.
5. Cari **Saturnus** dan tekan **Terbang ke objek** untuk beralih ke model WebGL 2. Seret untuk mengitari planet dan melihat cincin dari sisi lain. Buka **Bulan** untuk memilih satelit. Tekan **Temukan di langit** pada panel planet untuk kembali ke arah planet dari Bumi.
6. Tekan **C** untuk garis rasi, **G** untuk kisi, **A** untuk pengaruh cahaya siang. Mode planetarium awal menampilkan bintang walaupun Matahari berada di atas cakrawala. Warna, kecerahan, bentang alam, orientasi permukaan, pencahayaan, dan ukuran objek bersifat ilustratif. Mode ringan otomatis memakai Canvas jika WebGL 2 tidak tersedia. Transisi terbang dinonaktifkan bila sistem meminta pengurangan gerak.

## Katalog dan mesin 3D

- [d3-celestial](https://github.com/ofrohn/d3-celestial) oleh Olaf Frohn, [lisensi BSD](vendor/celestial-LICENSE.txt). Katalog XHIP, nama, dan diagram rasi diringkas dari stars.6.json, starnames.json, constellations.json, dan constellations.lines.json ke vendor/sky.json. Ada 5.044 bintang, 88 rasi dan 89 pola karena Serpens terbagi dua. Setiap baris bintang menyimpan nomor HIP, asensio rekta dan deklinasi J2000 dalam derajat, magnitudo, indeks warna, nama dan singkatan rasi. Gerak diri tiap bintang diabaikan.
- [Deep Star Maps](https://science.nasa.gov/svs/deep-star-maps/) oleh Ernie Wright, NASA Scientific Visualization Studio. Peta J2000 starmap_4k.jpg diproyeksikan ke bola langit. Bintang latar tambahan di peta ini hanya dapat dilihat. Bintang dalam katalog juga dapat dipilih.
- [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) dengan [lisensi MIT](vendor/three-LICENSE.txt). Modul space.js menggambar permukaan, cahaya malam, cincin, sabuk asteroid, dan lintasan. Kamera menggunakan proyeksi perspektif. Peta sistem menggunakan skala visual. Ketika kamera tiba, objek ditampilkan tersendiri. Panel struktur dan gerak Matahari tetap berupa diagram, mode Meteor menggunakan animasi langit, dan Bima Sakti memakai awan titik tiga dimensi.
- Modul dome.js menggunakan rotasi EQJ ke horizon dari Astronomy Engine. Sembilan objek bergerak dalam tampilan Langit adalah Matahari, Bulan, dan tujuh planet selain Bumi. Modul observatory.js mengatur pencarian, pelacakan dan lokasi. Kode aplikasi tidak mengirim koordinat pengamat ke server.

## Mulai menjelajah

**Ada 38 objek yang bisa dipilih** dalam katalog, meliputi Matahari, 8 planet, 24 satelit alami, Ceres, dan 4 komet. Untuk melihat satu keluarga planet, buka planet tersebut lalu tekan tab **Bulan**. Jumlah dalam kurung adalah banyaknya satelit yang ditampilkan. Merkurius dan Venus tidak mempunyai bulan.

| Induk | Satelit yang disertakan |
| --- | --- |
| Bumi | Bulan |
| Mars | Phobos, Deimos |
| Jupiter | Io, Europa, Ganymede, Callisto |
| Saturnus | Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Hyperion, Iapetus, Phoebe |
| Uranus | Miranda, Ariel, Umbriel, Titania, Oberon |
| Neptunus | Proteus, Triton, Nereid |

### Fitur interaktif

- Pilih **Gerak Matahari** di bawah jam. Pusat massa tata surya menjadi titik tetap. Garis penuh menunjukkan 12 tahun sebelum tanggal terpilih. Garis putus-putus menggambarkan 12 tahun sesudahnya. Penggaris lingkaran memakai satu jari-jari Matahari. Tekan **Gerakkan Matahari** untuk mempercepat waktu menjadi satu tahun Julian per detik. Jarak pada panel dihitung dalam ruang tiga dimensi, sementara gambar memproyeksikannya ke bidang ekliptika.
- Tombol **Putar permukaan** menampilkan rotasi Matahari yang dipercepat. Tekstur bola berputar dengan periode ilustratif sekitar 25 hari. Matahari berupa plasma dengan laju rotasi yang berbeda menurut lintang. [NASA menjelaskan rotasi dan orbit Matahari](https://science.nasa.gov/sun/facts/).
- Di **Bima Sakti**, pilih **Putar orbit Matahari**. Satu putaran ilustratif mewakili sekitar 230 juta tahun dan berlangsung sekitar 23 detik pada laju gambar normal. Tur memiliki waktu sendiri yang terpisah dari kalender 1950–2100. Pilih titik tata surya untuk kembali. [Pusat massa dan gerak Matahari](https://spaceplace.nasa.gov/barycenter/en/).
- Di **Meteor**, pilih Perseid, Orionid, atau Taurid. Ketuk langit untuk memunculkan jejak dan seret untuk memindahkan titik asal semu meteor. Geser pengatur intensitas atau tekan tombol hujan meteor. Tombol di bawahnya menuju komet induk. Pada ponsel, buka panel dengan tanda panah. Lanskap, intensitas, geometri pandangan, dan meteor merupakan animasi edukatif, tanpa prakiraan visibilitas lokal. Rujukan NASA mencakup [Perseid](https://science.nasa.gov/solar-system/meteors-meteorites/perseids/), [Orionid](https://science.nasa.gov/solar-system/meteors-meteorites/orionids/) dan [Taurid](https://science.nasa.gov/solar-system/comets/2p-encke/).
- Tab **Profil** tiap planet memuat massa, gravitasi, kepadatan, kecepatan lepas, suhu, kemiringan, arah rotasi, atmosfer, geologi atau cuaca, dan misi. Pada tab **Struktur**, ketuk bagian dalam penampang atau nama lapisan. Model ini menyederhanakan batas lapisan. Warna dan ketebalan bersifat skematis. Rujukan meliputi [suhu planet](https://science.nasa.gov/resource/solar-system-temperatures/) dan [NASA Science](https://science.nasa.gov/solar-system/planets/).
- Tab **Orbit** menyediakan kontrol untuk mempercepat rotasi. Coba buka lapisan awan di Venus dan Bumi. Pada Jupiter, Saturnus, Uranus, atau Neptunus, tampilkan dan sembunyikan cincin. Cincin tipis diperjelas secara visual.
- Di tab **Bulan**, seret bidang orbit dan pilih satelit. Gunakan laju satu jam per detik untuk melihat perubahan posisi. Ukuran dan jarak disesuaikan. Bidang acuan relatif mengikuti orbit satelit pertama. Garis putus-putus menandai orbit retrograd. Untuk keluar dari tampilan satu bulan, tekan tombol kembali ke sistem induknya atau Esc.

### Kontrol umum

- Seret peta untuk mengubah sudut pandang. Gulir, cubit, atau gunakan tombol + dan − untuk mengatur pembesaran. Tombol bidik mengembalikan kamera.
- Klik planet atau namanya. Saat permukaan ditampilkan, seret untuk memutar objek. Pada layar kecil, gulir panel informasi untuk melihat semua data. Daftar objek juga menampilkan benda yang sedang berada di luar layar atau tertutup benda lain.
- Klik jam untuk mengatur tanggal dan waktu lokal. Tanggal pilihan dimulai dalam keadaan dijeda. Pilih laju **+1 hari/dtk** untuk melihat revolusi planet. Laju negatif memutar balik waktu. **Sekarang** menyelaraskan waktu dengan perangkat.
- Buka **Daftar objek → Komet Halley → Lihat Halley dekat Matahari** untuk menjelajahi 28 Juli 2061 UTC. Tanggal lokal bisa berbeda menurut zona waktu.
- Pada **Bima Sakti**, titik hijau menunjukkan perkiraan letak tata surya. Pilih titik untuk kembali.
- Buka lapisan untuk mengatur garis orbit, label, debu galaksi, sabuk asteroid, atau jarak proporsional. Ukuran benda selalu diperbesar supaya terlihat.
- Gunakan tombol **i** untuk panduan dan atribusi. Pintasan yang tersedia meliputi / untuk pencarian, panah untuk memutar, Spasi untuk jeda, R untuk mengembalikan kamera, dan Esc untuk kembali.

## Data dan cara kerja

| Komponen | Sumber dan pemrosesan |
| --- | --- |
| Jam, hari, tanggal dan zona | Jam perangkat dan zona waktu peramban. Ketepatannya mengikuti pengaturan perangkat. |
| Delapan planet dan Bulan | [Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy) oleh Don Cross, lisensi MIT. Posisi dan kecepatan dihitung ulang setiap detik saat waktu nyata aktif. HelioState dipakai untuk planet dan GeoMoonState untuk Bulan, dengan rotasi dari ekuatorial ke ekliptika J2000. |
| Ceres dan komet | [NASA JPL Horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html). Target 1 Ceres, 1P/Halley, 2P/Encke, 109P/Swift–Tuttle dan 67P/Churyumov–Gerasimenko. File rosetta.json adalah data komet 67P. Setiap berkas JSON memuat 5.522 sampel dengan interval 10 hari sejak 1 Desember 1949 pukul 00.00 UT. Setiap baris berisi x, y, z dalam satuan astronomi, lalu vx, vy, vz dalam satuan astronomi per hari. Pusatnya Matahari (500@10). Interpolasi Hermite kubik menghasilkan posisi dan kecepatan di antara sampel. |
| Matahari | Tabel bary.json memuat 6.465 sampel JPL Horizons DE441 berjarak 10 hari sejak 1 Januari 1937 UT, target 10, pusat 500@0. Format dan interpolasi sama dengan tabel komet. Rentang lebih luas diperlukan untuk jejak 12 tahun di kedua sisi waktu pilihan. Peta utama mengikuti Matahari, sehingga pergeserannya terlihat di mode Gerak Matahari. |
| Satelit planet lain | Astronomy Engine menghitung keempat satelit Galilea. Tabel moon-*.json dari Horizons memuat 2.761 sampel per satelit lain, berjarak 20 hari sejak 1 Desember 1949 TDB. Urutan kolom adalah sumbu semimayor dalam km, eksentrisitas, inklinasi, bujur simpul naik, argumen periapsis, dan anomali rata-rata dalam derajat. Acuan ekliptika J2000 dengan pusat planet induk. Program menginterpolasi elemen, menghitung jumlah revolusi dari periode nominal, lalu memecahkan persamaan Kepler. Posisi dan kecepatan ini merupakan pendekatan. [Elemen orbit JPL](https://ssd.jpl.nasa.gov/sats/elem/) dan [parameter fisik JPL](https://ssd.jpl.nasa.gov/sats/phys_par/). |
| Parameter fisik | [JPL Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html), [NASA Ceres](https://science.nasa.gov/dwarf-planets/ceres/facts/) dan [NASA 1P/Halley](https://science.nasa.gov/solar-system/comets/1p-halley/). Nilai dibulatkan. Periode komet bisa berubah antarlintasan. |
| Angin surya | [NOAA SWPC solar-wind-speed.json](https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json), kecepatan proton dalam km/s dan waktu pengukuran UTC. |
| Estimasi Kp | [NOAA SWPC planetary_k_index_1m.json](https://services.swpc.noaa.gov/json/planetary_k_index_1m.json), estimasi indeks aktivitas geomagnetik global dari 0 sampai 9. Grafik menampilkan paling banyak 60 menit terakhir yang tersedia. |

Saat tab aktif, dua sumber NOAA diperiksa setiap menit. Peramban mencoba lagi hingga dua kali jika permintaan gagal. Sampel berusia lebih dari 15 menit diberi penanda data lama. Jika internet terputus sebelum ada sampel, nilai ditandai tidak tersedia. Data NOAA selalu mengacu pada waktu pengamatan aktual, termasuk ketika tanggal simulasi diubah.

## Cara visualisasi dibuat

Renderer memproyeksikan koordinat tiga dimensi ke Canvas 2D secara ortografis. Setiap piksel pada bola mengambil sampel peta permukaan berdasarkan bujur dan lintang. Arah cahaya, bayangan, atmosfer, awan Bumi, cincin Saturnus, dan korona Matahari dirender terpisah. Bagian depan cincin menutupi sebagian bola dan bagian belakangnya berada di balik bola.

Garis orbit merupakan perkiraan elips dari posisi dan kecepatan sesaat. Mode awal memadatkan jarak secara nonlinier dan memperlebar pemisahan Bumi–Bulan. Mode jarak proporsional memakai satu faktor konversi jarak untuk semua benda. Pada kedua mode, proyeksi sudut kamera dapat memperpendek jarak yang terlihat. Angka di panel selalu berasal dari model fisik.

Bima Sakti berupa model spiral prosedural dengan partikel bintang dan debu. Letak Matahari digambarkan kira-kira separuh jari-jari cakram berdasarkan [NASA](https://science.nasa.gov/learn/basics-of-space-flight/chapter1-1/). Sebaran bintang, sabuk asteroid, cahaya, orientasi bola, permukaan inti Halley dan ekornya adalah ilustrasi. Ekor komet muncul dalam model saat jarak dari Matahari kurang dari 4 satuan astronomi. Batas itu merupakan pilihan visual. Peta ini ditujukan untuk eksplorasi dan pendidikan.

## Membangun dari kode sumber

Gunakan Node.js 20 atau yang lebih baru dari dalam folder hasil ekstraksi. Tidak perlu memasang paket tambahan.

```sh
node test.cjs
node build.cjs
```

Buka **index.html** yang terbentuk. Untuk memperbarui berkas pratinjau, gunakan `node build.cjs Orbita-3D.html`. Sumber antarmuka ada di page.html, layout.css, observatory.css, dan ui.js. Modul astro.js menghitung posisi. render.js serta galaxy.js menggambar model. Peta dan font ada di assets, pustaka ada di vendor.

Modul worlds.js memuat profil planet, katalog satelit, dan perhitungan elemen orbit. explore.js menangani bentuk satelit 3D, interior, sistem bulan, jejak Matahari, dan meteor.

Bila diperlukan, `node refresh-jpl.cjs` mengunduh ulang 25 tabel dari Horizons secara berurutan dan menggantinya setelah struktur dasar diperiksa. Jalankan pengujian dan kompilasi ulang setelah memperbarui tabel. Pembaruan tabel bersifat opsional. Aplikasi yang dibuka pengguna tidak mengakses Horizons langsung.

## Pemeriksaan dan batas ketelitian

- Pengujian langit membandingkan dua jalur perhitungan di Astronomy Engine untuk 135 pasangan azimut dan ketinggian, pada lima lokasi dan tiga waktu. Uji ini mengukur konsistensi internal. Pengujian juga memeriksa jadwal Matahari dan Sirius.

- test.cjs memeriksa simpul interpolasi, jarak, kecepatan, serta kestabilan perhitungan pada lima tanggal dari 1950 sampai 2100.
- checks.json berisi sampel pembanding JPL pada 31 Desember 2026 pukul 00.00 UT. Pada saat itu, selisih vektor posisi model untuk Phobos sekitar 17 km, Titan 101 km, Miranda 54 km, Triton 31 km, dan Nereid 1.856 km. Selisih untuk pusat Matahari terhadap pusat massa sekitar satu meter pada sampel tersebut. Nilai ini bergantung pada objek dan tanggal.
- Posisi Bumi pada 31 Desember 2026 pukul 00.00 UT dibandingkan dengan satu vektor independen JPL Horizons, target 399, pusat 500@10, ekliptika J2000. Selisih tiga dimensinya sekitar 497 km. Hasil satu sampel ini tidak menentukan batas galat pada tanggal atau objek lain.
- Waktu simulasi dibatasi dari 1 Januari 1950 hingga 31 Desember 2100 UTC. Angka yang tampil adalah hasil model dan pembulatan. Untuk keperluan presisi tinggi gunakan [Horizons](https://ssd.jpl.nasa.gov/horizons/).

## Kredit

- Tekstur 20 satelit tambahan dan tautan model disertakan dalam [daftar sumber NASA](TEKSTUR.md). Phobos, Deimos, Mimas, dan Hyperion memakai geometri segitiga, normal permukaan, dan koordinat tekstur dari model NASA. Phoebe, Nereid, dan Proteus memakai ilustrasi berbahan peta Ceres. Orientasi, rotasi, warna, cahaya, bentuk inti serta ekor komet disederhanakan. Lihat [Encke](https://science.nasa.gov/solar-system/comets/2p-encke/), [Swift–Tuttle](https://science.nasa.gov/solar-system/comets/109p-swift-tuttle/) dan [67P](https://science.nasa.gov/image-article/apod-2026-october-17-3d-67p/).

- Peta Matahari, planet, Bulan, awan dan cahaya malam Bumi dari [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Peta diproyeksikan ke bola, diberi pencahayaan serta penyesuaian warna. Tekstur Bulan juga dipakai sebagai bahan ilustrasi inti komet.
- Peta permukaan Ceres diekstrak dari [model Ceres NASA Visualization Technology Applications and Development](https://science.nasa.gov/resource/ceres-3d-model/). Peta diproyeksikan ke bola dan diberi pencahayaan saat aplikasi berjalan.
- Astronomy Engine memuat pemberitahuan MIT dalam vendor/astronomy.js. Font Manrope dan Space Grotesk memakai SIL Open Font License. Lisensi font disertakan di folder vendor.
