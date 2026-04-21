const { Telegraf } = require('telegraf');
const axios = require('axios');
const express = require('express');
const app = express();

// --- 1. WEB SERVER PALSU (Agar Render Tidak Tertidur) ---
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Bot Boba Space Sedang Aktif! 🚀'));
app.listen(PORT, () => console.log(`Server jalan di port ${PORT}`));

// --- 2. MESIN UTAMA BOT ---
const BOT_TOKEN = '8655368415:AAH4sBYttlaS_5QR281hEpoDZQa1vM3AtB0'; // <-- Ganti token di sini!
const bot = new Telegraf(BOT_TOKEN);

// --- 3. DAFTAR 5 API TERBAIK (SISTEM FALLBACK) ---
// Bot akan mencoba dari urutan 1 sampai 5. Jika satu gagal, langsung pindah ke berikutnya.
const fetchTiktokData = async (url) => {
    const apiList = [
        // API 1: TikWM (Peringkat #1 Paling Stabil)
        async () => {
            const res = await axios.get(`https://www.tikwm.com/api/?url=${url}`);
            if (res.data.code === 0) return { urlVideo: res.data.data.play, judul: res.data.data.title, kreator: res.data.data.author.nickname };
            throw new Error('API 1 Gagal');
        },
        // API 2: TiklyDown (Alternatif Open Source yang sangat bagus)
        async () => {
            const res = await axios.get(`https://api.tiklydown.eu.org/api/download?url=${url}`);
            if (res.data && res.data.video) return { urlVideo: res.data.video.noWatermark, judul: res.data.title, kreator: res.data.author.name };
            throw new Error('API 2 Gagal');
        },
        // API 3: Aemt TikTok Wrapper (Sering dipakai bot Telegram)
        async () => {
            const res = await axios.get(`https://aemt.me/download/tiktok?url=${url}`);
            if (res.data && res.data.status) return { urlVideo: res.data.result.video.noWatermark, judul: res.data.result.title, kreator: res.data.result.author.nickname };
            throw new Error('API 3 Gagal');
        },
        // API 4: Bypasser Lokal (Contoh struktur untuk API cadangan 4)
        async () => {
            const res = await axios.get(`https://api.douyin.wtf/api?url=${url}`);
            if (res.data && res.data.video_data) return { urlVideo: res.data.video_data.nwm_video_url, judul: res.data.desc, kreator: res.data.author.nickname };
            throw new Error('API 4 Gagal');
        },
        // API 5: Cadangan Terakhir (Contoh struktur untuk API ke 5)
        async () => {
            const res = await axios.get(`https://api.fgmods.is-a.dev/api/downloader/tiktok?url=${url}`);
            if (res.data && res.data.result) return { urlVideo: res.data.result.play, judul: res.data.result.title, kreator: res.data.result.author.nickname };
            throw new Error('API 5 Gagal');
        }
    ];

    // Proses Looping: Mencoba API satu per satu
    for (let i = 0; i < apiList.length; i++) {
        try {
            console.log(`Mencoba Server / API ke-${i + 1}...`);
            const data = await apiList[i]();
            return data; // Jika berhasil, langsung kembalikan data dan hentikan loop!
        } catch (error) {
            console.log(`Server / API ke-${i + 1} gagal, lanjut ke server berikutnya...`);
            // Jika ini API terakhir dan tetap gagal, lempar error ke luar
            if (i === apiList.length - 1) throw new Error('Semua 5 server sedang down');
        }
    }
};

// --- 4. TAMPILAN BOT & INTERAKSI USER ---

// Pesan Start yang Colorful & Detail
bot.start((ctx) => {
    const welcomeMessage = 
        `🎀 <b>HALO, KAK! SELAMAT DATANG DI BOBA SPACE!</b> 🎀\n\n` +
        `Kirimkan saja link video TikTok ke sini, nanti sistem kami akan mencarikan kualitas terbaik dan mengunduhnya <b>tanpa watermark</b>! 🍡✨\n\n` +
        `<i>Yuk, coba kirim satu link sekarang!</i> 🚀`;
    ctx.replyWithHTML(welcomeMessage);
});

// Respon saat dikirim link
bot.on('text', async (ctx) => {
    const messageText = ctx.message.text;

    if (messageText.includes('tiktok.com')) {
        // Bar Proses 1: Animasi Loading Awal
        const msg = await ctx.reply('🔍 <i>Sistem sedang memproses tautan...</i>\n[⬛⬛⬛⬜⬜⬜⬜] 30% ⏳', { parse_mode: 'HTML' });

        try {
            // Memanggil Fungsi 5 API Cadangan
            const dataTiktok = await fetchTiktokData(messageText);

            // Bar Proses 2: Animasi Mengunduh
            await ctx.telegram.editMessageText(ctx.chat.id, msg.message_id, null, '📥 <i>Terhubung ke server & menarik video...</i>\n[🟪🟪🟪🟪🟪⬜⬜] 75% ⚡', { parse_mode: 'HTML' });

            // Menyiapkan Data Visual untuk Caption (Estetik & Penuh Warna)
            const judulVideo = dataTiktok.judul ? dataTiktok.judul.substring(0, 50) + '...' : 'Video Tanpa Judul 🎬';
            const namaKreator = dataTiktok.kreator ? dataTiktok.kreator : 'Kreator Anonim 👤';

            const captionEstetik = 
                `✨ <b>B O B A  S P A C E  V I D E O</b> ✨\n\n` +
                `🏷️ <b>Judul:</b> <i>${judulVideo}</i>\n` +
                `👑 <b>Kreator:</b> ${namaKreator}\n` +
                `🔗 <b>Sumber:</b> <a href="${messageText}">Tonton Aslinya</a>\n\n` +
                `💖 <b>Status:</b> <i>Sukses diunduh tanpa watermark!</i> 🎉\n` +
                `🎀 <b>Bot by:</b> @bobapanas\n` +
                `🛒 <b>Belanja Barang Random Unik? Cek Toko Kami!</b> 🛍️`;

            // Bar Proses 3: Animasi Mengunggah ke Telegram
            await ctx.telegram.editMessageText(ctx.chat.id, msg.message_id, null, '🚀 <i>Mengirim file ke ruang obrolan...</i>\n[🟩🟩🟩🟩🟩🟩🟩] 100% ✨', { parse_mode: 'HTML' });

            // Kirim Video ke User
            await ctx.replyWithVideo({ url: dataTiktok.urlVideo }, {
                caption: captionEstetik,
                parse_mode: 'HTML',
                reply_to_message_id: ctx.message.message_id
            });

            // Bersihkan chat (hapus pesan loading bar)
            await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id);

        } catch (error) {
            console.error(error);
            // Pesan Error Estetik jika ke-5 API semuanya down
            const errorMessage = 
                `⚠️ <b>Aduh, Maaf Kak!</b> ⚠️\n\n` +
                `Semua 5 server pengunduh kami saat ini sedang sibuk atau link yang Kakak kirimkan di-private/dihapus oleh pemiliknya. ☁️\n\n` +
                `<i>Coba kirim link video lain atau tunggu beberapa saat lagi ya!</i> 🛠️`;
            await ctx.telegram.editMessageText(ctx.chat.id, msg.message_id, null, errorMessage, { parse_mode: 'HTML' });
        }
    } else {
        // Jika teks yang dikirim bukan link TikTok
        ctx.reply('Hmm... sepertinya itu bukan link TikTok ya, Kak? 🧐 Kirim link yang ada tulisan <b>tiktok.com</b>-nya ya! 🍡', { parse_mode: 'HTML' });
    }
});

bot.launch();
console.log('Bot Boba Space (5 API Pro) Berjalan Sempurna! 🚀');
