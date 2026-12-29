import type { ChecklistItem, FoodCategory, FoodSpot, ItineraryDay } from '../types/trip';

export const ITINERARY_DAYS: ItineraryDay[] = [
  {
    day: 1,
    label: 'Day 1',
    date: '1月1日',
    theme: '武昌古韵与长江日落',
    description: '从老街过早开启新年第一天，登高远眺三镇风光，傍晚在江桥上迎接元旦落日。',
    items: [
      {
        id: 'd1-breakfast',
        time: '08:30',
        title: '粮道街过早体验',
        district: '武昌区',
        tip: '错峰早点出发，可一次尝到热干面、油饼包烧麦与糊汤粉。',
      },
      {
        id: 'd1-tower',
        time: '10:30',
        title: '黄鹤楼与蛇山公园',
        district: '武昌区',
        tip: '元旦客流较多，建议提前在线预约门票，从西门或南门入园视野更佳。',
      },
      {
        id: 'd1-alley',
        time: '14:00',
        title: '昙华林文艺街区漫步',
        district: '武昌区',
        tip: '适合午后逛小店、歇脚喝咖啡，顺路感受老建筑与城市山坡肌理。',
      },
      {
        id: 'd1-bridge',
        time: '16:45',
        title: '武汉长江大桥日落',
        district: '武昌 / 汉阳',
        tip: '冬季日落约 17:20，江面风大记得戴围巾帽子，可乘轮渡过江看两岸灯火。',
      },
    ],
  },
  {
    day: 2,
    label: 'Day 2',
    date: '1月2日',
    theme: '东湖漫游与楚风博物',
    description: '放慢节奏感受荆楚文物底蕴，下午在开阔的东湖绿道散步骑行，晚上逛吃楚河汉街。',
    items: [
      {
        id: 'd2-museum',
        time: '09:30',
        title: '湖北省博物馆',
        district: '武昌区',
        tip: '重点看越王勾践剑与曾侯乙编钟；务必提前 5 天左右关注官方预约通道。',
      },
      {
        id: 'd2-lake',
        time: '13:30',
        title: '东湖绿道骑行或观光车',
        district: '武昌区',
        tip: '推荐听涛或磨山段，冬日阳光柔和，湖面视野开阔且适合拍照休息。',
      },
      {
        id: 'd2-hanjie',
        time: '18:00',
        title: '楚河汉街晚餐与夜景',
        district: '武昌区',
        tip: '餐饮选择丰富，适合安排一顿热气腾腾的湖北藕汤或武昌鱼正餐。',
      },
    ],
  },
  {
    day: 3,
    label: 'Day 3',
    date: '1月3日',
    theme: '汉口老街与江滩拾光',
    description: '收官日留给汉口老租界建筑群与江畔步道，轻松漫游并留足返程时间。',
    items: [
      {
        id: 'd3-street',
        time: '09:00',
        title: '山海关路过早 & 黎黄陂路',
        district: '江岸区',
        tip: '山海关路小吃集中，之后步行至黎黄陂路与巴公房子拍照打卡。',
      },
      {
        id: 'd3-jianghan',
        time: '12:30',
        title: '江汉路步行街与午餐',
        district: '江汉区',
        tip: '沿线保留不少历史建筑，适合顺便选购返程伴手礼。',
      },
      {
        id: 'd3-riverfront',
        time: '15:00',
        title: '汉口江滩漫步返程',
        district: '江岸区',
        tip: '沿江吹风告别江城，根据高铁或航班时间预留约 1 小时前往站点。',
      },
    ],
  },
];

export const FOOD_CATEGORIES: FoodCategory[] = ['全部', '过早', '正餐', '小吃夜市'];

export const FOOD_SPOTS: FoodSpot[] = [
  {
    id: 'food-reganmian',
    name: '热干面',
    category: '过早',
    neighborhood: '粮道街 / 山海关路',
    tip: '碱水面拌上醇厚芝麻酱与酸豆角，趁热拌匀口感最好，可配一碗蛋酒解腻。',
  },
  {
    id: 'food-doupi',
    name: '三鲜豆皮',
    category: '过早',
    neighborhood: '户部巷周边 / 江岸老街',
    tip: '外皮金黄酥脆，内里糯米、香菇与肉丁层次丰富，适合多人分着尝。',
  },
  {
    id: 'food-mianwo',
    name: '面窝与糊汤粉',
    category: '过早',
    neighborhood: '武昌司门口 / 老巷早餐铺',
    tip: '酥脆咸香的面窝泡进胡椒香气十足的鲜鱼糊汤粉里，是冬日早晨的经典搭配。',
  },
  {
    id: 'food-niuroumian',
    name: '生烫牛肉粉',
    category: '过早',
    neighborhood: '汉口多处老社区店',
    tip: '现烫嫩牛肉搭配骨汤与红油，寒潮天来一碗非常暖胃。',
  },
  {
    id: 'food-lotus-soup',
    name: '莲藕排骨汤',
    category: '正餐',
    neighborhood: '武昌 / 汉口湖北菜馆',
    tip: '元旦正值武汉洪湖粉藕季，汤色清润、藕块粉糯拉丝，必点暖冬招牌菜。',
  },
  {
    id: 'food-wuchang-fish',
    name: '清蒸或红烧武昌鱼',
    category: '正餐',
    neighborhood: '楚河汉街 / 万松园',
    tip: '肉质细腻鲜美，搭配藕汤与青菜就是很地道的湖北家常一桌。',
  },
  {
    id: 'food-shaomai',
    name: '重油烧麦',
    category: '小吃夜市',
    neighborhood: '粮道街 / 汉口老街',
    tip: '黑胡椒味浓厚、馅料软糯，趁热吃口感最佳，建议少量多尝。',
  },
  {
    id: 'food-duck',
    name: '卤鸭脖与藕片',
    category: '小吃夜市',
    neighborhood: '江汉路 / 返程伴手礼',
    tip: '夜宵追剧或带回程都合适，不常吃辣的朋友建议优先选择微辣或甜辣。',
  },
];

export const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'chk-id', text: '身份证及学生证 / 优惠证件', done: false },
  { id: 'chk-museum', text: '提前预约湖北省博物馆与黄鹤楼门票', done: false },
  { id: 'chk-coat', text: '防风保暖外套、围巾与手套（江边风大）', done: false },
  { id: 'chk-shoes', text: '适合日行万步的舒适防滑鞋', done: false },
  { id: 'chk-transit', text: '开通武汉地铁 / 公交乘车码', done: false },
  { id: 'chk-power', text: '充电宝与数据线', done: false },
  { id: 'chk-hotel', text: '确认酒店入住时间及返程车次 / 航班', done: false },
];
