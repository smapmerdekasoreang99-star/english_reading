module.exports = {
  id: 'complaint-email', tahap: 4, judul: 'A Complaint to an Online Shop',
  teks: `Dear Customer Service Team,

I am writing to complain about an order I placed on your website on 3 March. I ordered a pair of black running shoes in size 39, and I paid three hundred and fifty thousand rupiah, including delivery. According to your website, the shoes would arrive within three working days.

Unfortunately, the package arrived nine days later, and there were several problems with it. First, the shoes were brown instead of black. Second, they were size 41, which is much too big for me. Finally, the box was damaged, and one of the shoes had a deep scratch on the side. The receipt inside the box also showed a different customer's name.

I contacted your customer service through the chat feature twice, but I only received automatic replies saying that my message would be answered soon. Nobody has replied to me for more than a week. I also tried calling the phone number on your website, but no one answered. As a regular customer who has bought from your shop many times, I am very disappointed with this service.

I would therefore like you to send me the correct shoes in black, size 39, as soon as possible, and to arrange for the wrong pair to be collected at no cost to me. If the correct shoes are not available, I would like a full refund. I have attached photos of the shoes and the damaged box to this email. Please also explain why the delivery took so long.

I look forward to hearing from you within five working days. Yours faithfully, Rina Kusuma.`,
  arti: 'Tim Layanan Pelanggan yang terhormat,\n\nSaya menulis untuk mengajukan keluhan tentang pesanan yang saya buat di situs web Anda pada tanggal 3 Maret. Saya memesan sepasang sepatu lari hitam ukuran 39, dan saya membayar tiga ratus lima puluh ribu rupiah, termasuk ongkos kirim. Menurut situs web Anda, sepatu itu akan tiba dalam tiga hari kerja. Sayangnya, paket itu tiba sembilan hari kemudian, dan ada beberapa masalah. Pertama, sepatunya berwarna cokelat, bukan hitam. Kedua, ukurannya 41, yang terlalu besar bagi saya. Terakhir, kotaknya rusak, dan salah satu sepatu memiliki goresan dalam di bagian samping. Nota di dalam kotak juga mencantumkan nama pelanggan lain. Saya telah menghubungi layanan pelanggan Anda melalui fitur obrolan sebanyak dua kali, tetapi saya hanya menerima balasan otomatis yang mengatakan bahwa pesan saya akan segera dijawab. Tidak ada yang membalas saya selama lebih dari seminggu. Saya juga mencoba menelepon nomor di situs web Anda, tetapi tidak ada yang mengangkat. Sebagai pelanggan tetap yang sudah berkali-kali berbelanja di toko Anda, saya sangat kecewa dengan layanan ini. Karena itu, saya meminta Anda mengirimkan sepatu yang benar, warna hitam ukuran 39, secepatnya, dan mengatur penjemputan sepasang sepatu yang salah tanpa biaya bagi saya. Jika sepatu yang benar tidak tersedia, saya meminta pengembalian uang penuh. Saya telah melampirkan foto sepatu dan kotak yang rusak pada surel ini. Mohon jelaskan juga mengapa pengiriman memakan waktu begitu lama. Saya berharap mendapat jawaban dalam lima hari kerja. Hormat saya, Rina Kusuma.',
  kata: [['complain', 'mengeluh'], ['placed', 'membuat (pesanan)'], ['delivery', 'pengiriman'], ['package', 'paket'], ['scratch', 'goresan'],
    ['automatic', 'otomatis'], ['regular', 'tetap, langganan'], ['arrange', 'mengatur'], ['refund', 'pengembalian uang'], ['attached', 'melampirkan']],
  ide: [
    null,
    'The writer ordered black running shoes that should have arrived in three days.',
    'The package was late, and the shoes were the wrong colour and size and damaged.',
    'Customer service did not respond, so the writer is disappointed.',
    'The writer asks for the correct shoes or a full refund.',
    'The writer expects a reply within five working days.'],
  bs: [
    ['Rina ordered black running shoes in size 39.', true, 'Paragraf 1.'],
    ['The package arrived within three working days.', false, 'Tiba sembilan hari kemudian.'],
    ['The shoes she received were size 41.', true, 'Paragraf 2.'],
    ['Customer service replied quickly to her messages.', false, 'Hanya balasan otomatis.'],
    ['Rina has attached photos to the email.', true, 'Paragraf 4.'],
    ['Rina wants to pay extra for the wrong shoes to be collected.', false, 'Tanpa biaya baginya.']],
  rujukan: [
    ['it', 'there were several problems with it', 'the package', ['the website', 'the box', 'the delivery']],
    ['they', 'Second, they were size 41', 'the shoes', ['the boxes', 'the receipts', 'the customers']],
    ['which', 'size 41, which is much too big', 'size 41', ['the box', 'the scratch', 'the colour']],
    ['me', 'Nobody has replied to me', 'Rina', ['the customer service', 'the shop owner', 'the courier']],
    ['this service', 'very disappointed with this service', 'the shop\'s delivery and customer service', ['the running shoes', 'the website design', 'the payment method']]],
  sinonim: [
    ['complain', 'object', ['agree', 'thank', 'order']], ['Unfortunately', 'sadly', ['luckily', 'quickly', 'proudly']],
    ['damaged', 'broken', ['new', 'clean', 'empty']], ['contacted', 'reached out to', ['ignored', 'blocked', 'paid']],
    ['disappointed', 'let down', ['delighted', 'surprised', 'relieved']], ['correct', 'right', ['wrong', 'cheap', 'old']],
    ['available', 'in stock', ['sold out', 'broken', 'hidden']], ['arrange', 'organize', ['cancel', 'forget', 'refuse']]],
  soal: [
    { k: 'ide', t: 'What is the main purpose of the email?', p: ['To complain and request a fix', 'To order a new pair of running shoes', 'To thank the shop for fast delivery', 'To apply for a job at the shop'], j: 0,
      b: '"I am writing to complain about an order …" lalu meminta penyelesaian.' },
    { k: 'ide', t: 'What is paragraph 2 mainly about?', p: ['The problems with the package', 'The price of the shoes', 'The writer\'s requests', 'The replies from the customer service team'], j: 0,
      b: 'Paragraf 2 merinci masalah: terlambat, salah warna, salah ukuran, rusak.' },
    { k: 'organisasi', t: 'Which describes the organization of the email?', p: ['Order, problems, contact, requests', 'Thesis, arguments, reiteration', 'Orientation, complication, resolution', 'General statement, description'], j: 0,
      b: 'Latar pesanan → masalah → upaya menghubungi → permintaan → penutup.' },
    { k: 'rinci', t: 'How much did Rina pay for the shoes?', p: ['Three hundred and fifty thousand rupiah', 'Three hundred thousand rupiah', 'Four hundred and twenty-five thousand rupiah', 'Thirty-five thousand rupiah'], j: 0,
      b: '"… I paid three hundred and fifty thousand rupiah, including delivery."' },
    { k: 'rinci', t: 'How did Rina first try to contact customer service?', p: ['Through the chat feature', 'By visiting the shop in the city centre', 'By sending a letter', 'Through a friend'], j: 0,
      b: '"I contacted your customer service through the chat feature twice …"' },
    { k: 'rinci', t: 'What will Rina accept if the correct shoes are not available?', p: ['A full refund', 'A discount coupon', 'A different brand', 'A free bag'], j: 0,
      b: '"… I would like a full refund."' },
    { k: 'kata', t: 'The word "refund" in paragraph 4 is closest in meaning to …', p: ['money paid back', 'a new order', 'a delivery fee', 'a small discount on the next order'], j: 0,
      b: 'refund = pengembalian uang.' },
    { k: 'rujukan', t: '"Second, they were size 41 …" (paragraph 2) The word "they" refers to …', p: ['the shoes', 'the boxes', 'the receipts', 'the customers'], j: 0,
      b: 'Kalimat sebelumnya: "First, the shoes were brown instead of black."' },
    { k: 'inferensi', t: 'Why does Rina mention that she is a regular customer?', p: ['To stress her loyalty', 'To ask for a free membership card', 'To prove she knows the shop owner', 'To explain why she ordered size 41'], j: 0,
      b: 'Sebagai pelanggan setia, kekecewaannya terasa lebih besar.' },
    { k: 'inferensi', t: 'What does the receipt with another customer\'s name suggest?', p: ['The orders may have been mixed up.', 'Rina used a false name when she made the order online.', 'The shoes were stolen.', 'The shop is closed.'], j: 0,
      b: 'Kemungkinan pesanan Rina tertukar dengan pesanan orang lain.' },
    { k: 'inferensi', t: 'Why did Rina attach photos?', p: ['To prove the problems with the shoes', 'To show her new house', 'To advertise the shop', 'To show the size of her feet compared with the shoes'], j: 0,
      b: 'Foto menjadi bukti sepatu dan kotak yang rusak.' },
    { k: 'tujuan', t: 'Why does Rina mention the website\'s promise of three working days?', p: ['To show the delivery was late', 'To praise the website', 'To explain how shipping costs are calculated', 'To ask for a job'], j: 0,
      b: 'Janji tiga hari dibandingkan dengan kenyataan sembilan hari.' },
    { k: 'tujuan', t: 'What is the function of paragraph 4?', p: ['To state what Rina wants', 'To describe the shoes\' colour', 'To explain the payment method', 'To praise the courier'], j: 0,
      b: 'Paragraf 4 berisi permintaan: sepatu yang benar atau pengembalian uang.' },
    { k: 'tujuan', t: 'Why does Rina list the problems as "First", "Second", and "Finally"?', p: ['To organize her complaints clearly', 'To count the shoes she bought', 'To show the order of delivery days', 'To explain how to tie shoes'], j: 0,
      b: 'Penanda urutan membuat keluhan tersusun jelas.' },
    { k: 'sikap', t: 'How does Rina feel about the shop\'s service?', p: ['Disappointed', 'Delighted', 'Completely indifferent', 'Grateful'], j: 0,
      b: '"… I am very disappointed with this service."' },
    { k: 'sikap', t: 'The tone of the email is best described as …', p: ['firm but polite', 'rude and insulting', 'funny and relaxed', 'sad and hopeless'], j: 0,
      b: 'Rina tegas menyampaikan tuntutan dengan bahasa yang tetap sopan.' },
    { k: 'evaluasi', t: 'Which reply from the shop would best solve Rina\'s main problem?', p: ['Sending the right shoes free', 'Offering a ten percent discount on her next order', 'Sending another pair in size 41', 'Apologizing without any action'], j: 0,
      b: 'Permintaan utama: sepatu yang benar tanpa biaya tambahan.' },
    { k: 'evaluasi', t: 'Which detail best supports Rina\'s claim that the customer service was poor?', p: ['She received only automatic replies.', 'The shoes were brown.', 'The box was damaged.', 'She ordered size 39 black running shoes for herself.'], j: 0,
      b: 'Balasan otomatis dan tidak ada jawaban lebih dari seminggu.' },
    { k: 'evaluasi', t: 'Is Rina\'s request reasonable?', p: ['Yes, the shop made several errors.', 'No, because she ordered the wrong size.', 'No, because the shoes arrived early.', 'Yes, because she wants free shoes forever.'], j: 0,
      b: 'Kesalahan warna, ukuran, kerusakan, dan keterlambatan berasal dari toko.' },
    { k: 'rinci', t: 'What problems did Rina find with the package?', p: ['The wrong colour', 'The wrong size', 'A damaged box and a scratch', 'A missing left shoe'], j: [0, 1, 2],
      b: 'Paragraf 2.' },
    { k: 'rinci', t: 'Tentukan benar atau salah berdasarkan email.', bs: [['Rina placed her order on 3 March.', true], ['Rina wants the wrong shoes collected at her own cost.', false], ['Nobody answered the phone number on the website.', true], ['Rina is a first-time customer of the shop.', false]],
      b: 'Penjemputan tanpa biaya bagi Rina; ia pelanggan tetap.' }
  ]
};
