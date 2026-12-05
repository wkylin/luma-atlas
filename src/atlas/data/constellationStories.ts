export interface ConstellationStory {
  name: string; english: string; subtitle: string; story: string; observe: string; highlights: string;
}

/** Editorial descriptions correspond to the figures in starChart.ts, not real-time sky positions. */
export const constellationStories: ConstellationStory[] = [
  { name: '北斗七星（大熊座）', english: 'Big Dipper · Ursa Major', subtitle: '以一柄星勺，寻找北方', story: '北斗七星是大熊座中最醒目的星群，由七颗亮星勾勒出斗身与斗柄。它并非独立星座，却是许多人认识北方夜空的起点。', observe: '顺着斗口两颗星，从天璇指向天枢并延长约五倍距离，可以找到北极星。北极星的高度主要取决于观测地点的纬度，在同一地点通常变化很小。', highlights: '天枢 Dubhe · 天璇 Merak · 开阳 Mizar' },
  { name: '猎户座', english: 'Orion', subtitle: '猎人腰间的三颗星', story: '猎户座横跨天赤道，以排列整齐的腰带三星闻名。橙红色的参宿四和蓝白色的参宿七，点亮了猎人的肩与脚。', observe: '先找到紧密排成一线的腰带三星，再向两侧寻找四颗较亮的星，便能辨认出猎户的轮廓。腰带下方的剑附近藏着猎户座大星云。', highlights: '参宿四 Betelgeuse · 参宿七 Rigel · 猎户座大星云' },
  { name: '仙后座', english: 'Cassiopeia', subtitle: '夜空中的一笔 W', story: '仙后座的五颗主要亮星组成容易辨认的 W 或 M 形。希腊神话中，她是仙女座安德洛墨达的母亲，故事与邻近的英仙座相连。', observe: '在北天寻找一条折线。随着季节和夜晚时间变化，这个 W 会围绕北天极转动，看起来也可能倒过来。', highlights: '王良一 Caph · 王良四 Schedar · 策 Navi' },
  { name: '天鹅座', english: 'Cygnus', subtitle: '沿着银河展翅的天鹅', story: '天鹅座沿银河伸展，其主要亮星形成著名的北十字。天津四位于天鹅尾部，也是夏季大三角的一个顶点。', observe: '找到明亮的天津四，沿十字的长轴向另一端看，可以找到辇道增七；这颗星在望远镜中是一对颜色对比鲜明的双星。', highlights: '天津四 Deneb · 天津一 Sadr · 辇道增七 Albireo' },
  { name: '狮子座', english: 'Leo', subtitle: '春夜中的雄狮', story: '狮子座的头部和胸部呈反向问号形，常被称为镰刀；轩辕十四是这把镰刀底部的一颗亮星。星座后部的三角形勾勒出狮身。', observe: '从轩辕十四向上沿弧线寻找镰刀，再向东连接五帝座一，可以拼出狮子的身形。', highlights: '轩辕十四 Regulus · 五帝座一 Denebola · 轩辕十二 Algieba' },
  { name: '双子座', english: 'Gemini', subtitle: '并肩的双子', story: '双子座以两颗相邻的亮星北河二与北河三最容易辨认。希腊神话把它们想象为兄弟卡斯托耳和波吕克斯。', observe: '先找到两颗相距不远的亮星，分别从它们向同一方向追踪较暗的星，就像两个人并肩站立。', highlights: '北河二 Castor · 北河三 Pollux · 井宿三 Alhena' },
  { name: '天蝎座', english: 'Scorpius', subtitle: '红色的心，与弯曲的尾', story: '天蝎座拥有一条弯曲而修长的星链，形似蝎子的身体与尾刺。心宿二是一颗醒目的红色超巨星，位于蝎子的心脏附近。', observe: '先寻找带红色光泽的心宿二，再沿亮星向南追踪弯曲的尾巴。靠近地平线时，能否看到完整轮廓取决于所在地。', highlights: '心宿二 Antares · 尾宿八 Shaula · 房宿三 Dschubba' },
  { name: '天琴座', english: 'Lyra', subtitle: '织女星旁的小竖琴', story: '小巧的天琴座围绕织女星展开。织女星是北天最明亮的恒星之一，与天津四、河鼓二共同组成夏季大三角。', observe: '找到明亮的织女星后，附近几颗较暗的星组成一个小平行四边形。环状星云也位于天琴座，需要借助望远镜观察。', highlights: '织女一 Vega · 渐台二 Sheliak · 环状星云 M57' },
  { name: '金牛座', english: 'Taurus', subtitle: '红色牛眼与七姐妹', story: '金牛座的毕宿五像牛眼一样泛着橙红色；附近的毕星团构成 V 字形牛脸。昴星团则是一簇肉眼可见的年轻恒星。', observe: '沿猎户座腰带三星向毕宿五方向延伸，可以找到金牛座；继续看向另一侧，可寻找紧凑的昴星团。', highlights: '毕宿五 Aldebaran · 五车五 Elnath · 昴星团' },
  { name: '御夫座', english: 'Auriga', subtitle: '五边形中的明亮肩星', story: '御夫座的主要亮星组成一个不规则五边形，五车二是其中最明亮的一颗。它实际上是一个由多颗恒星组成的系统。', observe: '从明亮的五车二出发，依次寻找周围较暗的星；五车五常用来连接御夫座与金牛座的轮廓。', highlights: '五车二 Capella · 五车三 Menkalinan · 五车五 Elnath' },
  { name: '大犬座', english: 'Canis Major', subtitle: '追随猎人的天狼', story: '大犬座最引人注目的是天狼星，它是除太阳外夜空中视亮度最高的恒星。传统故事中，大犬伴随猎户穿行夜空。', observe: '沿猎户座腰带的方向向东南延伸，可以找到明亮的天狼星；大犬座其余星点在它的南侧铺展开。', highlights: '天狼星 Sirius · 军市一 Mirzam · 弧矢七 Adhara' },
  { name: '巨蟹座', english: 'Cancer', subtitle: '暗淡星座中的蜂巢', story: '巨蟹座位于双子座与狮子座之间，主要星星较暗。它最有名的天体之一是疏散星团 M44，也称蜂巢星团。', observe: '在远离城市灯光的夜晚寻找淡淡的星群；使用双筒望远镜，蜂巢星团会呈现为散开的星点。', highlights: '柳宿增十 Tarf · 鬼宿四 Asellus Australis · 蜂巢星团 M44' },
  { name: '室女座', english: 'Virgo', subtitle: '沿着弧线找到角宿一', story: '室女座面积广阔，明亮的角宿一是辨认它的关键。这个方向还分布着室女座星系团，其中的许多星系需要望远镜才能观察。', observe: '沿北斗斗柄的弧线延伸，先找到大角星，继续延伸便可找到蓝白色的角宿一。这条找星路线常被称为「弧到大角，延到角宿」。', highlights: '角宿一 Spica · 上相 Porrima · 室女座星系团' },
  { name: '牧夫座', english: 'Boötes', subtitle: '大角星照亮的风筝', story: '牧夫座以暖橙色的大角星为中心，周围星点勾勒出风筝般的形状。大角星是一颗明亮的红巨星。', observe: '顺着北斗七星的斗柄画出一条弧线，便能找到大角星；从它向北寻找几颗较暗的星，逐渐拼出牧夫座。', highlights: '大角星 Arcturus · 梗河一 Izar · 招摇 Seginus' },
  { name: '北冕座', english: 'Corona Borealis', subtitle: '一弯星光组成的冠冕', story: '北冕座由一串弧形星点组成，像一顶小小的王冠。希腊神话常将它与阿里阿德涅的冠冕联系在一起。', observe: '在牧夫座和武仙座之间寻找一弯半圆形星链，其中最亮的一颗是贯索四。远离灯光更容易看清整条弧线。', highlights: '贯索四 Alphecca · 贯索三 · 贯索五' },
  { name: '天鹰座', english: 'Aquila', subtitle: '飞越银河的雄鹰', story: '天鹰座的河鼓二十分明亮，两侧各有一颗较暗的伴星，形成容易辨认的三点一线。河鼓二也是中国传说中的牛郎星。', observe: '找到河鼓二，再寻找它两侧的河鼓一和河鼓三；将它与织女星、天津四连起来，便得到夏季大三角。', highlights: '河鼓二 Altair · 河鼓三 Tarazed · 河鼓一 Alshain' },
  { name: '人马座', english: 'Sagittarius', subtitle: '银河深处的茶壶', story: '人马座中几颗亮星组成了著名的「茶壶」星群。朝这个方向望去，视线接近银河系中心，星云与星团尤其丰富。', observe: '在南方较低的天空寻找茶壶形轮廓。暗夜里，银河仿佛从壶嘴升起；能看到多高，取决于观测地点和季节。', highlights: '箕宿三 Kaus Australis · 斗宿四 Nunki · 银河系中心方向' },
  { name: '飞马座', english: 'Pegasus', subtitle: '秋夜里展开的四方形', story: '飞马座最醒目的图案是秋季四边形。四颗星围出一块宽阔的天空，其中东北角的壁宿二如今归属于仙女座。', observe: '寻找四颗间距较大的亮星组成的近似方形；沿其中一角延伸，可以接上仙女座的星链。', highlights: '室宿一 Markab · 室宿二 Scheat · 壁宿二 Alpheratz' },
  { name: '仙女座', english: 'Andromeda', subtitle: '通向邻近星系的星链', story: '仙女座从飞马座四边形的一角向外延伸。著名的仙女座星系 M31 是银河系的邻近大型星系，在暗夜中可呈现为一团淡光。', observe: '从壁宿二沿星链找到奎宿九，再转向附近较暗的星；在足够黑暗的天空中寻找模糊光斑，双筒望远镜更容易辨认。', highlights: '壁宿二 Alpheratz · 奎宿九 Mirach · 仙女座星系 M31' },
  { name: '英仙座', english: 'Perseus', subtitle: '英雄与忽明忽暗的星', story: '英仙座与仙后座、仙女座的神话相连。大陵五是一颗著名的食双星，因伴星遮掩而呈现规律性的亮度变化。', observe: '从仙后座的 W 形向附近寻找英仙座的星链。每年八月前后，英仙座流星雨的辐射点位于这个方向；流星可划过天空各处。', highlights: '天船三 Mirfak · 大陵五 Algol · 英仙座流星雨' },
];
