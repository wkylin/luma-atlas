import { SKY_STARS, type SkyClass } from '@/atlas/data/skyCatalogue';
import { magnitudeDifferences, spectralDifferences } from '@/atlas/data/catalogueReview';

interface StarStory { chinese: string; description: string }
/** Introductions to selected bright stars; other chart stars use their catalogue measurements. */
const stories: Record<string, StarStory> = {
  Dubhe: { chinese: '天枢', description: '北斗七星斗口的两颗指极星之一。沿天璇指向天枢，再延长约五倍距离，可以找到北极星。' },
  Merak: { chinese: '天璇', description: '北斗七星斗口的另一颗指极星，与天枢一起为寻找北极星提供方向。' },
  Mizar: { chinese: '开阳', description: '北斗斗柄中间的亮星；视力良好、天空足够暗时，可以尝试分辨它旁边的辅星。' },
  Betelgeuse: { chinese: '参宿四', description: '猎户肩上的红色超巨星，亮度会随时间变化。它温暖的橙红色与猎户座另一端蓝白色的参宿七形成鲜明对比。' },
  Rigel: { chinese: '参宿七', description: '猎户座脚部的蓝白色亮星。与腰带三星一起，它为辨认猎户的身形提供了清晰的线索。' },
  Mintaka: { chinese: '参宿三', description: '猎户座腰带三星之一。三颗亮星排列成直线，是认识猎户座及周围冬季星空的常用起点。' },
  Alnilam: { chinese: '参宿二', description: '猎户腰带中间的一颗亮星，和两侧的参宿三、参宿一组成醒目的直线。' },
  Alnitak: { chinese: '参宿一', description: '猎户腰带三星之一。它所在的区域附近有丰富的星云，暗夜里的深空摄影常以此为目标。' },
  Caph: { chinese: '王良一', description: '仙后座 W 形轮廓一端的亮星。它是一颗变星，亮度会发生细微变化。' },
  Schedar: { chinese: '王良四', description: '仙后座 W 形中的亮星之一，呈暖色调。沿着折线可以继续找到同一星座中的其他星点。' },
  Deneb: { chinese: '天津四', description: '天鹅座尾部的明亮恒星，也是夏季大三角的一角。天鹅座的长轴从这里穿过银河延伸。' },
  Albireo: { chinese: '辇道增七', description: '天鹅座头部附近的亮星。在小型望远镜中，它呈现为一对色彩对比鲜明的星点。' },
  Regulus: { chinese: '轩辕十四', description: '狮子座最亮的恒星，位于狮子头部「镰刀」图案的底端，也靠近太阳在天空中经过的黄道。' },
  Castor: { chinese: '北河二', description: '双子座中代表双子之一的亮星。望远镜可以分辨其部分伴星，它实际上是一个多星系统。' },
  Pollux: { chinese: '北河三', description: '双子座最亮的恒星，呈暖橙色。它与附近的北河二共同标记出双子的头部。' },
  Antares: { chinese: '心宿二', description: '天蝎座心脏附近的红色超巨星。它的暖红色使它在弯曲的天蝎星链中格外醒目。' },
  Vega: { chinese: '织女一', description: '天琴座最亮的恒星，也是夏季大三角的顶点之一。在中国传统故事中，它与河鼓二隔着银河遥相呼应。' },
  Aldebaran: { chinese: '毕宿五', description: '金牛座中醒目的橙红色恒星，被想象为公牛的眼睛。它看似位于毕星团前方，但并不是该星团的成员。' },
  Elnath: { chinese: '五车五', description: '标记金牛角尖的一颗蓝白色亮星，也常被用来勾勒相邻御夫座的轮廓。' },
  Capella: { chinese: '五车二', description: '御夫座最亮的星。肉眼看到的一个光点实际上是一个多星系统，是寻找御夫座五边形的好起点。' },
  Sirius: { chinese: '天狼星', description: '除太阳外，地球夜空中视亮度最高的恒星。沿猎户腰带三星的方向延伸，通常可以找到它。' },
  Tarf: { chinese: '柳宿增十', description: '巨蟹座的亮星之一。巨蟹座整体较暗，在远离城市灯光的地方更容易辨认它的星链。' },
  Spica: { chinese: '角宿一', description: '室女座最亮的星，在天空中呈蓝白色。沿北斗斗柄的弧线经过大角星后继续延伸，可以找到它。' },
  Arcturus: { chinese: '大角星', description: '牧夫座最亮的星，是一颗橙色巨星。沿着北斗斗柄向外画弧线，就能找到这颗明亮的星。' },
  Alphecca: { chinese: '贯索四', description: '北冕座的亮星，位于一弯半圆形星链中，像冠冕上较明亮的一颗宝石。' },
  Altair: { chinese: '河鼓二', description: '天鹰座的亮星，又称牛郎星。它与两侧的河鼓一、河鼓三组成容易辨认的三点一线。' },
  KausAustralis: { chinese: '箕宿三', description: '人马座一颗明亮的蓝白色恒星，位于著名的「茶壶」星群附近。朝这个方向望去，视线接近银河系中心。' },
  Nunki: { chinese: '斗宿四', description: '人马座茶壶轮廓中的一颗亮星，可作为寻找这一片银河星野的路标。' },
  Markab: { chinese: '室宿一', description: '飞马座四边形的一角。把四颗间距较大的亮星连起来，就能在秋夜找到这幅宽阔的图案。' },
  Alpheratz: { chinese: '壁宿二', description: '飞马座四边形的一角，同时是仙女座星链的起点；在现代星座边界中，它属于仙女座。' },
  Mirach: { chinese: '奎宿九', description: '仙女座星链中的橙色亮星。沿它附近的星点转向，可以尝试寻找仙女座星系。' },
  Mirfak: { chinese: '天船三', description: '英仙座最亮的恒星，位于一片较疏散的星群附近。它是寻找英仙座轮廓的好起点。' },
  Algol: { chinese: '大陵五', description: '著名的食双星。伴星周期性地遮挡主星，使它的亮度出现可观察的变化，因此也被称为「眨眼的星」。' },
  Hamal: { chinese: '娄宿三', description: '白羊座最亮的恒星，呈温暖的橙色。它与附近的娄宿一、娄宿二共同组成白羊座头部微微弯曲的短弧。' },
  Sheratan: { chinese: '娄宿一', description: '白羊座第二亮的恒星，紧邻娄宿三与娄宿二，在秋夜东方升起时常与它们一起被认出。' },
  Mesarthim: { chinese: '娄宿二', description: '白羊座头部短弧末端的恒星，在望远镜中可分辨为一对靠得很近的双星。' },
  Zubenelgenubi: { chinese: '氐宿一', description: '天秤座的著名亮星，位于黄道附近。它与天秤座另一侧的氐宿四曾被古人视作天蝎伸出的双螯。' },
  Zubeneschamali: { chinese: '氐宿四', description: '天秤座最亮的恒星，是一颗呈蓝白色的主序星，与氐宿一共同标出天秤的秤杆两端。' },
  'Lib.gamma': { chinese: '氐宿三', description: '天秤座三角形轮廓中的一颗橙色巨星，帮助勾勒出天平向南延伸的一侧。' },
  DenebAlgedi: { chinese: '垒壁阵四', description: '摩羯座最亮的恒星，位于倒三角形「星船」的东端，实际上是一个食双星系统。' },
  Dabih: { chinese: '牛宿一', description: '摩羯座西端较明亮的恒星，靠近牛宿二，用双筒望远镜就能看到它附近存在相伴的星点。' },
  Algedi: { chinese: '牛宿二', description: '摩羯座西北角的一颗光学双星，与牛宿一相邻，构成羊头轮廓的一角。' },
  Sadalsuud: { chinese: '虚宿一', description: '宝瓶座最亮的恒星，位于星座北端，是一颗与危宿一相伴的黄色超巨星。' },
  Sadalmelik: { chinese: '危宿一', description: '宝瓶座另一颗主要亮星，与虚宿一在秋夜高空中遥相呼应，是辨认宝瓶座轮廓的关键路标。' },
  Skat: { chinese: '羽林军二十六', description: '宝瓶座南侧的一颗白色恒星，沿着水流方向的星链向下延伸，靠近南鱼座的北落师门。' },
  Alrescha: { chinese: '外屏七', description: '双鱼座两条暗淡星链交汇处的「绳结」恒星，是从两条鱼线交点辨认双鱼座的重要标志。' },
  'Psc.eta': { chinese: '右更二', description: '双鱼座东侧星链末端的亮星，是整个星座中视亮度较高的一颗黄色巨星。' },
  'Psc.gamma': { chinese: '霹雳二', description: '双鱼座西侧「双鱼小圆环」中的亮星，在飞马座四边形南侧的暗星群里较容易识别。' },
  Rasalhague: { chinese: '候', description: '蛇夫座最亮的恒星，位于持蛇者的头部位置，与武仙座的帝座在夏夜高空中相距不远。' },
  Sabik: { chinese: '宋', description: '蛇夫座南侧的亮星，位于天蝎座与人马座之间的银河边缘，勾勒出蛇夫向南延伸的轮廓。' },
  Cebalrai: { chinese: '宗正一', description: '蛇夫座东肩位置的一颗橙色巨星，帮助连接起蛇夫座宽阔的多边形身躯。' },
  Kornephoros: { chinese: '河中', description: '武仙座最亮的恒星，呈黄色，位于「拱心石」梯形南侧，是寻找武仙座轮廓的明亮支点。' },
  Rasalgethi: { chinese: '帝座', description: '武仙座南端的红超巨星，亮度会随时间缓慢变化，在望远镜中还可以看到一颗相伴的蓝绿色伴星。' },
  'Her.zeta': { chinese: '天纪二', description: '武仙座「拱心石」梯形的一角，在夏夜北冕座与织女星之间很容易顺着梯形认出。' },
  Diphda: { chinese: '土司空', description: '鲸鱼座最亮的恒星，在秋夜南方较低、星点稀疏的天区里格外清晰，呈暖橙色。' },
  Menkar: { chinese: '天囷一', description: '鲸鱼座头部的红色巨星，位于金牛座与白羊座以南，是辨认鲸鱼头部多边形的起点。' },
  Mira: { chinese: '蒭藁增二', description: '著名的长周期脉冲变星。它的亮度大约每隔三百余天大幅起伏一次，最亮时肉眼清晰可见，最暗时则需借助望远镜。' },
  Alphard: { chinese: '星宿一', description: '长蛇座最亮的恒星，呈橙色。它所在的周围天区缺少其他亮星，因此在春夜南方显得尤为孤立醒目。' },
  'Hya.zeta': { chinese: '柳宿六', description: '长蛇座头部小巧多边形轮廓中的亮星，位于巨蟹座与小犬座附近，是蛇头向蛇身过渡的节点。' },
  'Hya.gamma': { chinese: '平一', description: '长蛇座尾部方向的一颗黄色巨星，沿着室女座和乌鸦座南方的长蛇星链向东延伸。' },
  Acrux: { chinese: '十字架二', description: '南十字座最亮的恒星，位于十字长轴的南端。它是一颗明亮的蓝白色多星系统，在上海常年处于地平线以下。' },
  Mimosa: { chinese: '十字架三', description: '南十字座第二亮的蓝白色巨星，位于十字横轴东端，是南天银河旁十分耀眼的亮星。' },
  Gacrux: { chinese: '十字架一', description: '南十字座十字顶端的红巨星，它温暖的橙红色与另外三颗蓝白色亮星形成柔和对比。' },
  Imai: { chinese: '十字架四', description: '构成南十字座横轴西端的蓝白色恒星，虽比其余三颗稍暗，却与它们共同组成紧致的十字轮廓。' },
};
const classes: Record<SkyClass, string> = {
  O: 'O 型，通常呈蓝色', B: 'B 型，通常呈蓝白色', A: 'A 型，通常呈白色',
  F: 'F 型，通常呈黄白色', G: 'G 型，通常呈黄色', K: 'K 型，通常呈橙色', M: 'M 型，通常呈红色',
};
const stars = new Map(SKY_STARS.map(star => [star[0], star]));
export function starInfo(name: string) {
  const record = stars.get(name);
  if (!record) return null;
  const story = stories[name];
  return {
    name, title: story ? `${story.chinese} · ${name}` : name,
    description: story?.description ?? `${name} 是这组星座图中的一颗恒星。它与附近的星点共同构成我们从地球看见的轮廓；图中的连线是帮助辨认的想象线。`,
    magnitude: record[3].toFixed(2), spectral: classes[record[4]],
    reviewNotice: [magnitudeDifferences.has(name) ? '视星等' : '', spectralDifferences.has(name) ? '光谱' : ''].filter(Boolean).join('、'),
    coordinates: `赤经 ${record[1].toFixed(3)} 小时 · 赤纬 ${record[2].toFixed(3)}°`,
  };
}
