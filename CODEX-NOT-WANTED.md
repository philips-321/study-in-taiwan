# CODEX — Hal yang Tidak Boleh Diulang

Dokumen ini adalah guardrail kerja yang berlaku lintas topik halaman wisata, edukasi, dan pembelajaran bahasa. Simpan sebagai instruksi backstage; jangan tampilkan di navigasi atau footer situs.

## Cara memakai dokumen ini

- Baca file ini sampai selesai sebelum mengedit.
- Baca juga `.md` khusus topik yang diunggah untuk pekerjaan tersebut sampai selesai. File topik berisi materi dan kebutuhan khusus; file ini berisi larangan kualitas yang berlaku lintas topik.
- Bedakan instruksi pemilik di chat, materi topik, dan catatan internal. Jangan memasukkan catatan kerja ke halaman pengunjung.
- Jika ada konflik yang mengubah hasil secara material, tanyakan pemilik. Jangan menebak.
- Jangan meringkas, menghapus, atau mengganti materi wajib dari file topik hanya demi membuat halaman lebih pendek.

## Kesalahan yang tidak boleh terjadi lagi

### 1. Jangan memasukkan narasi atau kalimat yang sudah ditolak

- Jika pemilik meminta bagian narasi dihapus, hapus elemen HTML-nya secara fisik, termasuk judul, isi, daftar isi, anchor, metadata, dan salinan tersembunyinya.
- Jangan menambahkan pembuka seperti “Bapak dan Ibu, …” atau gaya pemandu yang tidak diminta.
- Setelah perubahan, cari ulang teks yang ditolak dengan `rg`; jangan hanya memeriksa tampilan browser.

### 2. Jangan menampilkan catatan internal di halaman publik

Jangan masukkan hal-hal berikut ke HTML, JavaScript, JSON, alt text, caption, atau metadata halaman tamu:

- log pengecekan HTTP, tanggal pemeriksaan, User-Agent, fallback browser, status deployment, atau metode testing;
- catatan “dibuat oleh Codex”, proses pembuatan website, checklist internal, blocker internal, atau detail cache/CDN;
- instruksi kerja untuk agen dan provenance internal yang tidak diminta untuk pengunjung.

Provenance publik harus ditulis singkat dan alami. Jika pemilik meminta sumber atau tautan, tampilkan sumber yang diminta tanpa menambahkan log penelitian.

### 3. Kontrol bahasa tidak boleh menjadi link mati

- Jangan memakai `href="#"` untuk kontrol bahasa.
- Gunakan tombol atau link yang benar-benar bekerja.
- Uji klik `ID`, `中文`, dan `EN` di browser desktop serta mobile.
- Setidaknya `lang`, judul, status aktif, dan label antarmuka harus berubah. Jangan mengklaim seluruh artikel diterjemahkan jika yang berubah hanya antarmuka.
- Pertahankan kontrol bahasa di kanan atas dengan posisi dan perilaku konsisten.

### 4. Jangan mendaur ulang satu gambar untuk beberapa keterangan berbeda

- Jika empat kartu memiliki empat keterangan, gunakan empat file crop atau aset yang benar-benar berbeda.
- Jangan memakai `colors.webp` yang sama empat kali lalu mengandalkan `object-position` sebagai pengganti crop fisik.
- Periksa `src` setiap kartu dan pastikan setiap gambar dapat dimuat sendiri.
- Crop panel secara fisik sedekat mungkin dengan subjeknya. Jangan menyimpan poster utuh jika poster mengandung informasi yang dilarang.

### 5. Jangan mengganti visual utama dengan SVG geometris sederhana

- Visual anatomi atau tahap kegiatan harus cukup jelas, rapi, dan sesuai kualitas yang diminta pemilik.
- Gunakan foto/ilustrasi edukatif orisinal berkualitas baik untuk visual utama. SVG sederhana hanya boleh dipakai bila memang diminta untuk diagram yang sesuai.
- Pastikan label edukatif tetap tersedia sebagai HTML semantik atau caption, bukan hanya tertanam di gambar.
- Periksa hasil render secara visual, bukan hanya keberadaan file.

### 6. Semua teks Mandarin yang terlihat harus punya audio

- Setiap kata, istilah, judul, dan kalimat Mandarin yang ditampilkan dengan `lang="zh-Hant"` harus memiliki kontrol suara yang dapat ditekan.
- Gunakan suara Mandarin Taiwan (`zh-TW`) melalui Web Speech API atau aset audio lokal yang sesuai.
- Tombol suara harus memiliki label aksesibel dan tidak mengganggu tabel di mobile.
- Uji jumlah kontrol suara, klik tombol, dan perilaku saat browser tidak menyediakan speech synthesis. Jangan mengklaim audio tersedia jika hanya ada ikon tanpa handler.

### 7. Jangan memasukkan informasi transaksi atau kontak yang dilarang

Jangan masukkan harga, tarif, paket transaksi, alamat lengkap, nomor telepon, reservasi, peta, kode QR, detail pembayaran, atau informasi kontak ke halaman/aset publik bila instruksi topik melarangnya. Larangan berlaku juga untuk:

- teks tersembunyi dan accordion;
- alt text, nama file, metadata, JSON, dan gambar poster;
- salinan yang hanya ditutup dengan CSS.

Jika pemilik meminta tautan sumber, tampilkan hanya tautan yang diminta dan jangan menyalin informasi transaksi/kontak dari halaman sumber.

### 8. Jangan menghilangkan sumber yang diminta pemilik

- Jika pemilik menyebut URL referensi atau sumber asli dan meminta dicantumkan, masukkan sebagai tautan publik yang jelas.
- Bedakan referensi dokumentasi pihak ketiga dari sumber resmi.
- Jangan mengaku membaca, menonton, atau memverifikasi sumber jika memang belum dilakukan.

### 9. Jangan membuat halaman terlihat selesai padahal interaksinya rusak

Sebelum menyatakan selesai, uji minimal:

- daftar isi dan tombol kembali;
- kontrol bahasa;
- flashcard: sebelumnya, berikutnya, buka/tutup arti, acak, ulang dari awal;
- tombol suara Mandarin;
- semua gambar lazy-loaded dan gambar di atas lipatan;
- tabel dapat dibaca/di-scroll pada mobile;
- tidak ada horizontal overflow atau placeholder kosong.

### 10. Jangan mengklaim deployment hanya karena commit berhasil

- Baca kembali file dari GitHub setelah push.
- Buka URL publik yang benar-benar sudah diterbitkan.
- Cek HTTP, judul, aset, JavaScript, interaksi, dan tampilan mobile dengan browser nyata/headless.
- Jika CDN/deployment masih menyajikan versi lama, laporkan sebagai belum selesai dan tunggu atau laporkan blocker tersebut.

## Checklist wajib sebelum commit

- [ ] Semua kalimat/section yang diminta dihapus benar-benar tidak ada di source maupun hasil render.
- [ ] Tidak ada catatan teknis internal di halaman pengunjung.
- [ ] Kontrol bahasa bukan `href="#"` dan sudah diuji klik.
- [ ] Setiap kartu visual memakai aset yang tepat dan tidak mengulang gambar yang sama tanpa alasan.
- [ ] Visual anatomi/stage terlihat layak pada desktop dan mobile.
- [ ] Semua teks Mandarin memiliki tombol audio yang berfungsi atau fallback yang jujur.
- [ ] Tidak ada informasi transaksi/kontak yang dilarang pada HTML, asset, alt text, nama file, atau metadata.
- [ ] Sumber yang diminta pemilik tercantum dengan jelas.
- [ ] `git diff --check` bersih.
- [ ] Browser test desktop/mobile lulus.
- [ ] URL publik dan semua aset penting terverifikasi setelah deployment.

## Pemeriksaan cepat yang dianjurkan

```sh
rg -n -i 'narasi|bapak dan ibu|pengecekan teknis|user-agent|fallback browser|harga|tarif|alamat|telepon|reservasi|google maps|kode qr' yilan/diy
git diff --check
```

Untuk uji browser, assert bahwa section yang dihapus berjumlah `0`, semua gambar memiliki `naturalWidth > 0`, kontrol bahasa mengubah state, tombol audio ada pada seluruh elemen Mandarin, dan `document.documentElement.scrollWidth <= innerWidth` pada mobile.

Jangan menutup pekerjaan dengan “sudah dibuat” sebelum checklist ini benar-benar diperiksa.
