module.exports = {
  id: 'rainbow', tahap: 3, judul: 'How a Rainbow Forms',
  teks: `A rainbow is a beautiful arc of colours that sometimes appears in the sky. Many people think it is magic, but it is actually caused by sunlight and water.

Sunlight looks white, but it is really a mix of many colours. When the sun shines after rain, there are still millions of tiny water drops in the air. As sunlight enters a drop, it bends and splits into different colours. The light then reflects off the back of the drop and bends again as it comes out. Because each colour bends a little differently, the colours spread out and form a band.

A rainbow always has the same order of colours: red, orange, yellow, green, blue, indigo, and violet. To see one, you must stand with the sun behind you and the rain in front of you. That is why rainbows are often seen in the morning or late afternoon, when the sun is low.

Next time it rains on a sunny day, look up and try to find a rainbow!`,
  arti: 'Pelangi adalah lengkungan warna-warni yang indah yang kadang muncul di langit. Banyak orang mengira pelangi itu sihir, tetapi sebenarnya pelangi disebabkan oleh sinar matahari dan air. Sinar matahari tampak putih, tetapi sebenarnya merupakan campuran banyak warna. Ketika matahari bersinar setelah hujan, masih ada jutaan tetes air kecil di udara. Saat sinar matahari masuk ke dalam tetes air, sinar itu dibelokkan dan terurai menjadi berbagai warna. Cahaya itu kemudian dipantulkan oleh bagian belakang tetes air dan dibelokkan lagi ketika keluar. Karena setiap warna dibelokkan sedikit berbeda, warna-warna itu menyebar dan membentuk sebuah pita. Pelangi selalu memiliki urutan warna yang sama: merah, jingga, kuning, hijau, biru, nila, dan ungu. Untuk melihatnya, kamu harus berdiri dengan matahari di belakangmu dan hujan di depanmu. Itulah sebabnya pelangi sering terlihat pada pagi hari atau sore hari, ketika matahari rendah. Lain kali hujan turun saat hari cerah, lihatlah ke atas dan cobalah mencari pelangi!',
  kata: [['arc', 'lengkungan'], ['appears', 'muncul'], ['sunlight', 'sinar matahari'], ['drops', 'tetes'], ['bends', 'membelok'],
    ['splits', 'terurai'], ['reflects', 'memantul'], ['band', 'pita/jalur'], ['indigo', 'nila'], ['violet', 'ungu']],
  ide: [
    'A rainbow is an arc of colours caused by sunlight and water.',
    'Sunlight bends, splits, and reflects inside water drops to form colours.',
    'Rainbows have a fixed order of colours and are seen with the sun behind you.',
    'Readers are invited to look for a rainbow.'],
  bagian: { jenis: 'explanation text', bagian: [
    ['general statement', 'memperkenalkan pelangi dan penyebab umumnya', [0, 1]],
    ['explanation', 'menjelaskan proses terbentuknya pelangi dan cara melihatnya', [2, 3, 4, 5, 6, 7, 8, 9]],
    ['closing', 'ajakan kepada pembaca', [10]]] },
  bs: [
    ['A rainbow is caused by sunlight and water.', true, 'Paragraf 1.'],
    ['Sunlight is made of only one colour.', false, 'Campuran banyak warna.'],
    ['Sunlight bends when it enters a water drop.', true, 'Paragraf 2.'],
    ['The colours of a rainbow can be in any order.', false, 'Urutannya selalu sama.'],
    ['To see a rainbow, the sun must be behind you.', true, 'Paragraf 3.'],
    ['Rainbows are usually seen at midnight.', false, 'Pagi atau sore hari.']],
  rujukan: [
    ['it', 'Many people think it is magic', 'a rainbow', ['the sky', 'the sun', 'the rain']],
    ['it', 'but it is really a mix of many colours', 'sunlight', ['the rainbow', 'the rain', 'the sky']],
    ['it', 'it bends and splits into different colours', 'sunlight', ['the drop', 'the air', 'the rainbow']],
    ['one', 'To see one', 'a rainbow', ['a raindrop', 'a colour', 'the sun']],
    ['That', 'That is why rainbows', 'having the sun behind you and the rain in front', ['the order of colours', 'the white colour of sunlight', 'the size of water drops']]],
  sinonim: [
    ['beautiful', 'lovely', ['ugly', 'dull', 'dark']], ['sometimes', 'occasionally', ['always', 'never', 'daily']],
    ['actually', 'really', ['falsely', 'rarely', 'hardly']], ['tiny', 'very small', ['huge', 'heavy', 'dry']],
    ['different', 'various', ['same', 'similar', 'single']], ['spread', 'extend', ['shrink', 'vanish', 'stop']],
    ['often', 'frequently', ['rarely', 'never', 'hardly']], ['try', 'attempt', ['refuse', 'forget', 'avoid']]],
  soal: [
    { k: 'ide', t: 'What does the text mainly explain?', p: ['How a rainbow forms', 'Why rain falls in the rainy season every year', 'How to paint a rainbow', 'The colour of the sun'], j: 0,
      b: 'Explanation text tentang terbentuknya pelangi.' },
    { k: 'ide', t: 'Paragraph 2 mainly explains …', p: ['how sunlight and water drops make colours', 'the order of the colours', 'when and where people can see rainbows in the sky most often', 'why rainbows are magic'], j: 0,
      b: 'Proses pembelokan, penguraian, dan pemantulan cahaya.' },
    { k: 'organisasi', t: 'How is the text organized?', p: ['General statement, explanation, closing', 'Orientation, events, reorientation', 'Goal, materials, steps for an experiment in the school laboratory', 'Thesis, arguments, reiteration'], j: 0,
      b: 'Explanation text.' },
    { k: 'rinci', t: 'What is sunlight really made of?', p: ['A mix of many colours', 'Only white light', 'Tiny drops of water that fall from the clouds after rain', 'Red and blue only'], j: 0,
      b: '"… it is really a mix of many colours."' },
    { k: 'rinci', t: 'Which colour comes first in a rainbow?', p: ['Red', 'Violet', 'Green', 'Yellow'], j: 0,
      b: '"… red, orange, yellow …"' },
    { k: 'rinci', t: 'Where must the sun be when you look at a rainbow?', p: ['Behind you', 'In front of you', 'Directly above your head in the middle of the day', 'Under the clouds'], j: 0,
      b: '"… stand with the sun behind you …"' },
    { k: 'kata', t: 'The word "splits" in paragraph 2 is closest in meaning to …', p: ['separates', 'joins', 'disappears completely into the air', 'freezes'], j: 0,
      b: 'splits = terurai, terpisah.' },
    { k: 'rujukan', t: '"To see one, you must stand with the sun behind you …" (paragraph 3) The word "one" refers to …', p: ['a rainbow', 'a raindrop', 'one of the seven colours of light', 'the sun'], j: 0,
      b: '"one" menggantikan a rainbow.' },
    { k: 'inferensi', t: 'Why are rainbows rarely seen at midday?', p: ['The sun is too high.', 'There is never rain at midday.', 'Water drops disappear completely when the clock reaches twelve.', 'The air is too cold.'], j: 0,
      b: 'Pelangi terlihat saat matahari rendah.' },
    { k: 'inferensi', t: 'What would happen without water drops in the air?', p: ['No rainbow would form.', 'The rainbow would be brighter.', 'The rainbow would have only one colour, which would be white.', 'The sun would bend.'], j: 0,
      b: 'Pelangi butuh tetes air.' },
    { k: 'inferensi', t: 'What can be inferred from "Many people think it is magic"?', p: ['Rainbows look surprising.', 'Rainbows are rare in Indonesia.', 'Scientists still know nothing about how rainbows are formed.', 'Magic causes rain.'], j: 0,
      b: 'Pelangi tampak menakjubkan sehingga dikira sihir.' },
    { k: 'tujuan', t: 'Why does the writer say that sunlight "looks white"?', p: ['To contrast how it looks with what it is', 'To describe the colour of the clouds on a rainy afternoon', 'To explain why the sky is blue', 'To describe the moon'], j: 0,
      b: 'Tampak putih, padahal campuran banyak warna.' },
    { k: 'tujuan', t: 'What is the purpose of the last sentence?', p: ['To encourage readers to look for a rainbow', 'To explain the order of colours in a rainbow again', 'To warn about rain', 'To describe magic'], j: 0,
      b: 'Ajakan kepada pembaca.' },
    { k: 'tujuan', t: 'What is the purpose of the text?', p: ['To explain a natural process', 'To tell a legend about a princess who walked on a rainbow', 'To give a recipe', 'To report news'], j: 0,
      b: 'Explanation text menjelaskan proses alam.' },
    { k: 'sikap', t: 'How does the writer feel about rainbows?', p: ['Admiring', 'Afraid', 'Bored', 'Angry'], j: 0,
      b: '"… a beautiful arc of colours …"' },
    { k: 'sikap', t: 'What does the writer think of the idea that rainbows are magic?', p: ['It is not correct.', 'It is completely true.', 'It is the best explanation that scientists have found so far.', 'It is frightening.'], j: 0,
      b: '"… but it is actually caused by sunlight and water."' },
    { k: 'evaluasi', t: 'When are you most likely to see a rainbow?', p: ['In the late afternoon after rain', 'At midnight during a storm', 'At noon on a very dry, cloudless day in the middle of summer', 'Inside a dark room'], j: 0,
      b: 'Matahari rendah dan ada tetes hujan.' },
    { k: 'evaluasi', t: 'Which statement is true according to the text?', p: ['Each colour bends a little differently.', 'Rainbows have random colours.', 'You must look straight at the sun to see a rainbow clearly.', 'Sunlight has only one colour.'], j: 0,
      b: '"Because each colour bends a little differently …"' },
    { k: 'evaluasi', t: 'Which title best fits the text?', p: ['The Science of Rainbows', 'A Magic Bridge to the Sky Where the Angels Live', 'Why Rain Is Cold', 'Painting with Colours'], j: 0,
      b: 'Judul yang mencakup isi teks.' },
    { k: 'rinci', t: 'What happens to sunlight inside a water drop?', p: ['It bends', 'It splits into colours', 'It reflects off the back', 'It turns into rain'], j: [0, 1, 2],
      b: 'Paragraf 2.' },
    { k: 'rinci', t: 'Tentukan benar atau salah berdasarkan teks.', bs: [['A rainbow has seven colours.', true], ['Violet comes before red in a rainbow.', false], ['Rainbows can appear after rain on a sunny day.', true], ['Rainbows are caused by magic.', false]],
      b: 'Merah di awal, ungu di akhir; pelangi disebabkan cahaya dan air.' }
  ]
};
