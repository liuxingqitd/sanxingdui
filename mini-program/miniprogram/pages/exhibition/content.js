const museum = 'https://www.sxd.cn/'
const museumGuide = 'https://www.sxd.cn/Guide?type=3'
const maskReference = 'https://museum.shu.edu.cn/info/1030/3736.htm'
const treeReference = 'https://artsandculture.google.com/asset/bronze-tree-0015/4QFtGPFBL2km5Q'
const staffReference = 'https://artsandculture.google.com/asset/gold-sheath-for-a-scepter-unknown/ogGLKbi9hMB6xw'
const commons = 'https://commons.wikimedia.org/wiki/File:'
const cc0 = 'https://creativecommons.org/publicdomain/zero/1.0/'

module.exports = {
  navigation: [
    { id: 'about', label: '古蜀初见' },
    { id: 'history', label: '发现历程' },
    { id: 'treasures', label: '镇馆之宝' },
    { id: 'mysteries', label: '未解之谜' }
  ],
  hero: {
    eyebrow: '古蜀文明的时空来信',
    titleLines: ['沉睡三千年，', '一醒惊天下。'],
    description: '在四川广汉，与一双跨越千年的眼睛对望。\n从青铜的光影里，读懂一个非凡的古蜀世界。',
    image: '/assets/mask-front.jpg',
    alt: '三星堆青铜纵目面具，柱状眼球向前突出，双耳向两侧展开',
    caption: '青铜纵目面具 · 商代晚期',
    detailId: 'mask'
  },
  intro: {
    eyebrow: '在这里，重新认识古蜀',
    title: '一片土地，\n一段惊艳世界的文明。',
    paragraphs: [
      '成都平原北部，鸭子河南岸，三星堆的故事在这里展开。城墙、宫殿基址与埋藏坑中的珍贵器物，勾勒出古蜀先民生活与精神世界的一角。',
      '它与商周时期的中原文明既有联系，又展现出鲜明的地方特色。高大的青铜人像、奇异的面具与繁复的神树，让我们看到中华文明多元一体的丰富面貌。'
    ],
    stats: [
      { value: '4,500 年', label: '遗址历史可追溯至约' },
      { value: '12 km²', label: '遗址分布面积约' },
      { value: '古蜀', label: '长江上游的文明篇章' }
    ],
    note: '遗址年代约距今 4500 至 2900 年。下方代表青铜器多属商代晚期。'
  },
  history: {
    eyebrow: '从泥土中，重见天日',
    title: '一场仍在继续的发现',
    description: '从偶然发现玉石器，到多学科携手考古，古蜀的轮廓渐渐清晰。'
  },
  timeline: [
    {
      year: '1927',
      short: '最初的发现',
      title: '一批玉石器，叩开古蜀之门',
      eyebrow: '最初的发现',
      body: '广汉当地农民发现一批玉石器，三星堆逐渐进入学术视野。这里的首次发现年份采用三星堆博物馆现行简介中的1927年口径。',
      sourceUrl: museumGuide
    },
    {
      year: '1934',
      short: '科学发掘起步',
      title: '从偶然相遇，到考古求证',
      eyebrow: '科学发掘的起点',
      body: '华西协合大学博物馆组织了三星堆遗址的首次科学考古发掘。此后历代考古工作者持续调查与发掘，逐步揭示这处遗址的文化面貌。',
      sourceUrl: museumGuide
    },
    {
      year: '1986',
      short: '一醒惊天下',
      title: '青铜世界，破土而出',
      eyebrow: '两座埋藏坑的震撼',
      body: '一、二号“祭祀坑”相继发现。青铜大立人、纵目面具、神树与金杖等器物重见天日，令三星堆成为认识古蜀文明的重要窗口。',
      sourceUrl: museumGuide
    },
    {
      year: '2019',
      yearSuffix: '起',
      short: '新一轮考古',
      title: '更多器物，更多新的问题',
      eyebrow: '新发现，接续旧线索',
      body: '2019年以来，三至八号坑陆续被发现。考古发掘将文物保护与多学科研究结合，新的青铜器、金器和象牙等遗物，为理解古蜀社会提供了更多材料。',
      sourceUrl: museumGuide
    },
    {
      year: '2023',
      short: '新馆开启',
      title: '古蜀故事，有了新的讲述',
      eyebrow: '走进新的展陈空间',
      body: '三星堆博物馆新馆于2023年7月开放。更多出土文物与考古成果走进公众视野，让人们得以近距离观看古蜀先民留下的创造。',
      sourceUrl: museumGuide
    }
  ],
  gallery: {
    eyebrow: '以器物为线索',
    title: '在这里，与千年相遇。',
    description: '目光、姿态与纹样，是古蜀人留给今天的语言。点开一件文物，仔细看看。'
  },
  artifacts: [
    {
      id: 'mask',
      name: '青铜纵目面具',
      period: '商代晚期',
      material: '青铜',
      category: 'bronze',
      image: '/assets/mask-front.jpg',
      alt: '青铜纵目面具正面实拍',
      description: '柱状眼球向前凸出，宽大的双耳向两侧延展。夸张而有力的造型，是三星堆青铜艺术最鲜明的表达之一。',
      caption: '超越想象的古蜀面孔',
      measure: '1986 年',
      measureLabel: '同类代表器出土于二号坑',
      observe: '留意眼球与面部的连接方式，以及双耳上的纹饰。它并非普通人脸的写实再现，而是带有强烈象征意味的形象。',
      note: '研究提示：面具与古蜀传说中蚕丛的关系，是一种学术解释，尚无定论。',
      sourceUrl: maskReference
    },
    {
      id: 'tree',
      name: '一号青铜神树',
      period: '商代晚期',
      material: '青铜',
      category: 'bronze',
      image: '/assets/tree-full.jpg',
      alt: '一号青铜神树，树枝上栖息着鸟',
      description: '树干、树枝、神鸟与龙共同构成一个繁复的青铜世界。各部分分别铸造后组装，展现了古蜀先民高超的铸造和连接技术。',
      caption: '向天空生长的想象',
      measure: '3.96 米',
      measureLabel: '一号青铜神树现存高度',
      observe: '神树分为三层，每层伸出三枝，枝上栖鸟。顺着枝干寻找鸟、果实与龙，观察这些形象如何被组织在同一件器物中。',
      note: '研究提示：神树常被联系到扶桑、建木与通天的观念，具体含义仍待研究。',
      sourceUrl: treeReference
    },
    {
      id: 'gold',
      name: '戴金面罩青铜人头像',
      period: '商代晚期',
      material: '青铜与黄金',
      category: 'gold',
      image: '/assets/gold-head.jpg',
      alt: '戴金面罩的青铜人头像，金箔覆盖脸部',
      description: '青铜头像外贴敷薄薄的金面罩，眉眼处镂空，金色与青铜的色泽形成鲜明对比。这种复合材料的运用，展现了精巧的金属加工工艺。',
      caption: '青铜与黄金的相遇',
      measure: '金 + 铜',
      measureLabel: '两种材料共同构成的面孔',
      observe: '留意金箔如何顺应脸部起伏，以及眉、眼和嘴部的开口。不同材料的组合，赋予了这张面孔独特的视觉效果。',
      note: '研究提示：金面罩可能与身份或礼仪有关，具体使用方式不能仅凭外观确定。',
      sourceUrl: museumGuide
    },
    {
      id: 'standing',
      name: '青铜大立人像',
      period: '商代晚期',
      material: '青铜',
      category: 'bronze',
      image: '/assets/standing.jpg',
      alt: '青铜大立人像，头戴高冠，双手环握',
      description: '头戴高冠，身着长衣，赤足立于高台之上。大立人像以超乎寻常的尺度，展现出古蜀青铜造像的气度。',
      caption: '站立三千年的庄严',
      measure: '2.62 米',
      measureLabel: '通高，包含底座',
      observe: '重点观察双手：两手环握而中空，位置一高一低。原本是否执握象牙、权杖或其他物品，仍没有确定答案。',
      note: '研究提示：人物的具体身份与原持物，学界尚无定论。',
      sourceUrl: 'https://m.ccdi.gov.cn/content/d0/4d/3539.html'
    },
    {
      id: 'staff',
      name: '金杖',
      period: '商代晚期',
      material: '黄金',
      category: 'gold',
      image: '/assets/staff-cc0.jpg',
      alt: '三星堆金杖，细长的金皮上刻有人面、鱼与鸟的纹样',
      description: '金皮曾包卷在木芯之外，形成细长的杖。表面刻有人面、鱼、鸟等纹样，为理解古蜀的象征体系提供了珍贵线索。',
      caption: '刻在黄金上的古蜀密码',
      measure: '逾 1.4 米',
      measureLabel: '金杖长度',
      observe: '观察杖身上的纹样组合：鱼、鸟与人面被安排在相连的图像中。这些形象的含义，是研究者持续解读的课题。',
      note: '研究提示：金杖常被视为权力与祭仪的象征，其具体含义尚待考证。',
      sourceUrl: staffReference
    }
  ],
  tree: {
    eyebrow: '把想象，铸成青铜',
    title: '一树通天，\n万物有灵。',
    paragraphs: [
      '三层树枝，九只神鸟，蜿蜒而下的龙。古蜀人将花、鸟、龙与树连接在一起，铸成高近四米的青铜神树。',
      '它让人联想到古代神话中的扶桑与建木。神树是否承担沟通天地的礼仪功能？这是研究者提出的解释，仍需要更多考古证据。'
    ],
    stats: [
      { value: '3.96 米', label: '一号神树现高' },
      { value: '9 只', label: '枝头上的神鸟' }
    ],
    image: '/assets/tree-full.jpg',
    caption: '一号青铜神树，现高 3.96 米',
    detailId: 'tree'
  },
  mysterySection: {
    eyebrow: '答案之外，仍有想象',
    title: '未知，让探索继续。',
    description: '文物提供线索，考古不断求证。\n关于三星堆，我们还想知道更多。',
    researchTitle: '保持好奇，也尊重证据。',
    researchNote: '以下解释属于研究观点，不能视为已证实的历史事实。'
  },
  mysteries: [
    {
      id: 'mask',
      question: '为什么是“纵目”的面孔？',
      answer: '突出的眼睛和夸张的双耳，体现了独特的造型观念。有学者将其与古籍中蚕丛“纵目”的记载联系起来，但这层对应关系尚无定论。',
      source: '青铜面具形制与古代文献'
    },
    {
      id: 'pits',
      question: '珍贵的文物，为什么被埋入坑中？',
      answer: '器物的焚烧、破碎与集中掩埋现象，使研究者关注它们可能具有的祭祀与礼仪意义。埋藏的具体过程、动机和仪式细节，仍有待进一步研究。',
      source: '坑内器物的状态与层位关系'
    },
    {
      id: 'jinsha',
      question: '古蜀文明后来去了哪里？',
      answer: '成都金沙遗址出土的金器、玉器与青铜器，显示出与三星堆之间的文化联系。古蜀社会如何变化，三星堆与金沙如何衔接，是持续研究的重要课题，不能简单理解为文明突然消失。',
      source: '三星堆与金沙的器物比较'
    }
  ],
  closing: {
    eyebrow: '有些相遇，跨越三千年。',
    title: '下一次，在博物馆相见。',
    button: '复制三星堆博物馆官网地址',
    location: '四川省广汉市 · 三星堆博物馆',
    sourceUrl: museum
  },
  references: [
    { name: '三星堆博物馆：遗址与博物馆简介', sourceUrl: museumGuide },
    { name: '上海大学博物馆：青铜纵目面具', sourceUrl: maskReference },
    { name: '三星堆博物馆藏品：青铜神树', sourceUrl: treeReference },
    { name: '三星堆博物馆藏品：金杖', sourceUrl: staffReference }
  ],
  credits: [
    {
      name: '纵目面具',
      author: 'momo',
      license: 'CC BY 2.0',
      sourceUrl: commons + 'Bronze_Mask_with_Protruding_Eyes.jpg',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      notes: '照片使用缩小版本，列表与首页做显示裁切。'
    },
    {
      name: '青铜神树',
      author: 'Yumeto',
      license: 'CC BY-SA 4.0',
      sourceUrl: commons + '20250519_Bronze_Mythical_Tree_No._1_in_the_Sanxingdui_Museum.jpg',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      notes: '照片使用缩小版本，保留相同许可。'
    },
    {
      name: '青铜大立人像',
      author: 'Gary Todd',
      license: 'CC0',
      sourceUrl: commons + 'Bronze_Colossal_Standing_Figure,_Sanxingdui_b.jpg',
      licenseUrl: cc0,
      notes: '照片使用缩小版本。'
    },
    {
      name: '戴金面罩青铜人头像',
      author: 'Gary Todd',
      license: 'CC0',
      sourceUrl: commons + 'Bronze_Head_with_Gold_Foil,_Sanxingdui_0a.jpg',
      licenseUrl: cc0,
      notes: '照片使用缩小版本。'
    },
    {
      name: '金杖',
      author: 'Gary Todd',
      license: 'CC0',
      sourceUrl: commons + 'Sanxingdui_Gold_Scepter_(9950984395).jpg',
      licenseUrl: cc0,
      notes: '照片使用缩小版本。'
    }
  ]
}
