module.exports = {
  id: 'sea-turtles', tahap: 3, judul: 'Sea Turtles',
  teks: `Sea turtles are reptiles that live in the ocean. They have lived on Earth for more than one hundred million years, since the time of the dinosaurs. There are seven kinds of sea turtles in the world, and six of them can be found in Indonesian waters.

Sea turtles have a hard shell that protects their body. Unlike land turtles, they cannot pull their heads into their shells. Their legs are shaped like flippers, which help them swim long distances. Some sea turtles travel thousands of kilometres across the ocean every year. They eat sea grass, jellyfish, and other small sea animals.

Female turtles return to the beach where they were born to lay their eggs. At night, a mother turtle digs a hole in the sand and lays about one hundred eggs. After about two months, the baby turtles hatch and crawl to the sea. Sadly, only a few of them survive to become adults.

Today, many sea turtles are endangered because of plastic waste, fishing nets, and people who take their eggs.`,
  arti: 'Penyu adalah reptil yang hidup di laut. Penyu sudah hidup di Bumi selama lebih dari seratus juta tahun, sejak zaman dinosaurus. Ada tujuh jenis penyu di dunia, dan enam di antaranya dapat ditemukan di perairan Indonesia. Penyu memiliki tempurung keras yang melindungi tubuhnya. Tidak seperti kura-kura darat, penyu tidak dapat menarik kepalanya ke dalam tempurung. Kakinya berbentuk seperti sirip, yang membantunya berenang jauh. Beberapa penyu menempuh ribuan kilometer menyeberangi lautan setiap tahun. Penyu memakan lamun, ubur-ubur, dan hewan laut kecil lainnya. Penyu betina kembali ke pantai tempat mereka menetas untuk bertelur. Pada malam hari, induk penyu menggali lubang di pasir dan bertelur sekitar seratus butir. Setelah sekitar dua bulan, tukik menetas dan merangkak ke laut. Sayangnya, hanya sedikit di antara mereka yang bertahan hidup sampai dewasa. Saat ini, banyak penyu terancam punah karena sampah plastik, jaring ikan, dan orang-orang yang mengambil telurnya.',
  kata: [['reptiles', 'reptil'], ['ocean', 'laut/samudra'], ['dinosaurs', 'dinosaurus'], ['shell', 'tempurung'], ['flippers', 'sirip'],
    ['distances', 'jarak'], ['jellyfish', 'ubur-ubur'], ['hatch', 'menetas'], ['crawl', 'merangkak'], ['endangered', 'terancam punah']],
  ide: [
    'Sea turtles are ancient reptiles, and six kinds live in Indonesian waters.',
    'Sea turtles have hard shells and flippers, travel far, and eat sea plants and animals.',
    'Female turtles lay eggs on beaches, but few babies survive.',
    'Many sea turtles are endangered because of human activities.'],
  bagian: { jenis: 'report text', bagian: [
    ['general classification', 'menggolongkan penyu sebagai reptil laut yang sangat tua', [0, 1, 2]],
    ['description', 'menjelaskan tubuh, makanan, cara bertelur, dan ancaman bagi penyu', [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]] },
  bs: [
    ['Sea turtles are reptiles.', true, 'Paragraf 1.'],
    ['Sea turtles can pull their heads into their shells.', false, 'Tidak bisa.'],
    ['Some sea turtles travel thousands of kilometres every year.', true, 'Paragraf 2.'],
    ['Mother turtles lay their eggs in the water.', false, 'Di lubang pasir di pantai.'],
    ['Baby turtles crawl to the sea after hatching.', true, 'Paragraf 3.'],
    ['Plastic waste is good for sea turtles.', false, 'Salah satu ancaman.']],
  rujukan: [
    ['them', 'six of them can be found', 'the seven kinds of sea turtles', ['the dinosaurs', 'the oceans', 'the eggs']],
    ['which', 'which help them swim', 'their flipper-shaped legs', ['their shells', 'their heads', 'the jellyfish']],
    ['they', 'where they were born', 'the female turtles', ['the fishermen', 'the jellyfish', 'the tourists']],
    ['them', 'only a few of them survive', 'the baby turtles', ['the mother turtles', 'the fishing nets', 'the beaches']],
    ['their', 'people who take their eggs', 'the sea turtles', ['the fishermen', 'the birds', 'the dinosaurs']]],
  sinonim: [
    ['hard', 'solid', ['soft', 'weak', 'wet']], ['protects', 'guards', ['harms', 'hides', 'feeds']],
    ['travel', 'journey', ['rest', 'sleep', 'stay']], ['return', 'go back', ['leave', 'forget', 'run away']],
    ['small', 'tiny', ['huge', 'heavy', 'old']], ['survive', 'stay alive', ['die', 'disappear', 'escape']],
    ['Sadly', 'Unfortunately', ['Happily', 'Luckily', 'Quickly']], ['kinds', 'types', ['colours', 'sizes', 'homes']]],
  soal: [
    { k: 'ide', t: 'What is the text mainly about?', p: ['Facts about sea turtles', 'How dinosaurs lived in the ocean millions of years ago', 'How to catch fish with nets', 'Beaches in Bali'], j: 0,
      b: 'Report text tentang penyu.' },
    { k: 'ide', t: 'Paragraph 3 mainly tells us about …', p: ['how sea turtles lay eggs and hatch', 'what sea turtles eat', 'why sea turtles are in danger from plastic and fishing nets', 'how many kinds there are'], j: 0,
      b: 'Bertelur, menetas, dan sedikit yang bertahan.' },
    { k: 'organisasi', t: 'How is the text organized?', p: ['General classification, then description', 'Orientation, complication, resolution', 'Goal, materials, steps, and a friendly closing at the end', 'Thesis, arguments, reiteration'], j: 0,
      b: 'Report text.' },
    { k: 'rinci', t: 'How many kinds of sea turtles can be found in Indonesian waters?', p: ['Six', 'Seven', 'Nine', 'Two'], j: 0,
      b: '"… six of them can be found in Indonesian waters."' },
    { k: 'rinci', t: 'What do sea turtles eat?', p: ['Sea grass and jellyfish', 'Fruit and leaves', 'Rice and bread that people throw from their boats', 'Only plastic'], j: 0,
      b: '"They eat sea grass, jellyfish, and other small sea animals."' },
    { k: 'rinci', t: 'How many eggs does a mother turtle lay?', p: ['About one hundred', 'About ten', 'About one thousand in a single night', 'Two'], j: 0,
      b: '"… lays about one hundred eggs."' },
    { k: 'kata', t: 'The word "hatch" in paragraph 3 is closest in meaning to …', p: ['come out of the egg', 'swim fast', 'dig a deep hole in the sand on the beach', 'sleep'], j: 0,
      b: 'hatch = menetas.' },
    { k: 'rujukan', t: '"Their legs are shaped like flippers, which help them swim long distances." (paragraph 2) The word "which" refers to …', p: ['their flipper-shaped legs', 'their hard shells', 'the thousands of kilometres across the ocean', 'their heads'], j: 0,
      b: 'Kaki berbentuk siriplah yang membantu berenang.' },
    { k: 'inferensi', t: 'Why do only a few baby turtles become adults?', p: ['They face many dangers.', 'They do not like water.', 'Their mothers take them back to the beach every morning.', 'They grow too fast.'], j: 0,
      b: 'Tukik kecil menghadapi banyak bahaya.' },
    { k: 'inferensi', t: 'What can be inferred about a sea turtle\'s shell?', p: ['It protects the body but not the head.', 'It is soft.', 'It lets turtles pull their heads inside like land turtles.', 'It is made of plastic.'], j: 0,
      b: 'Kepala tidak bisa ditarik masuk.' },
    { k: 'inferensi', t: 'Why might mother turtles lay their eggs at night?', p: ['It is probably safer in the dark.', 'They cannot see in daylight.', 'The sand is hotter at night than during the day.', 'Tourists ask them to.'], j: 0,
      b: 'Malam hari lebih aman dari pengganggu.' },
    { k: 'tujuan', t: 'Why does the writer mention dinosaurs?', p: ['To show how long turtles have existed', 'To compare the size of turtles and dinosaurs in museums', 'To explain what dinosaurs ate', 'To describe beaches'], j: 0,
      b: 'Penyu sudah ada sejak zaman dinosaurus.' },
    { k: 'tujuan', t: 'What is the purpose of the last paragraph?', p: ['To explain the threats to sea turtles', 'To describe how baby turtles crawl to the sea at night', 'To list the seven kinds', 'To praise fishermen'], j: 0,
      b: 'Ancaman: plastik, jaring, pengambilan telur.' },
    { k: 'tujuan', t: 'What is the purpose of the text?', p: ['To give information about an animal', 'To tell a story about a turtle who becomes king of the ocean', 'To give steps for cooking', 'To advertise a beach'], j: 0,
      b: 'Report text memberi informasi.' },
    { k: 'sikap', t: 'How does the writer feel about baby turtles dying?', p: ['Sad', 'Happy', 'Amused', 'Proud'], j: 0,
      b: '"Sadly, only a few of them survive …"' },
    { k: 'sikap', t: 'What is the writer\'s attitude toward taking turtle eggs?', p: ['Disapproving', 'Approving', 'Excited', 'Uninterested'], j: 0,
      b: 'Disebut sebagai penyebab penyu terancam punah.' },
    { k: 'evaluasi', t: 'Which action would best help sea turtles?', p: ['Reducing plastic waste', 'Taking turtle eggs home as souvenirs from the beach', 'Using more fishing nets', 'Building lights on nesting beaches'], j: 0,
      b: 'Sampah plastik adalah salah satu ancaman.' },
    { k: 'evaluasi', t: 'Which statement is NOT true according to the text?', p: ['Sea turtles can pull their heads into their shells.', 'Sea turtles are reptiles.', 'Some sea turtles travel thousands of kilometres across the ocean every year.', 'Baby turtles crawl to the sea.'], j: 0,
      b: 'Penyu tidak dapat menarik kepalanya.' },
    { k: 'evaluasi', t: 'Which title best fits the text?', p: ['Sea Turtles: Ancient Ocean Travellers', 'How to Build a Hotel on a Beach Where Turtles Lay Eggs', 'The Life of Dinosaurs', 'Jellyfish of Indonesia'], j: 0,
      b: 'Judul yang mencakup isi teks.' },
    { k: 'rinci', t: 'Why are many sea turtles endangered?', p: ['Plastic waste', 'Fishing nets', 'People taking their eggs', 'Cold weather'], j: [0, 1, 2],
      b: 'Paragraf 4.' },
    { k: 'rinci', t: 'Tentukan benar atau salah berdasarkan teks.', bs: [['There are seven kinds of sea turtles in the world.', true], ['Baby turtles hatch after about two weeks.', false], ['Female turtles return to the beach where they were born.', true], ['All baby turtles become adults.', false]],
      b: 'Menetas setelah sekitar dua bulan; hanya sedikit yang bertahan.' }
  ]
};
