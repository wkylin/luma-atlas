# 恒星数据、观测投影与交互说明

## 使用范围

星座图鉴以**上海市中心（北纬 31.2304°、东经 121.4737°）和打开页面的时刻**为观测条件，页面显示北京时间（Asia/Shanghai）。时间在页面模块首次加载时固定，背景画布与图鉴共用，刷新页面可更新。不同星座和同一视野内的相邻星座使用相同时间、地点和投影；选择星座只是改变投影中心和视野，不重新拼贴星座。

从 J2000 赤经、赤纬出发，先用 IAU 1976 近似岁差转到观测日期，再用当地恒星时转换为地平坐标（东、北、天顶），最后以所选星座的方向为中心做球面立体投影。画面向上是当前视野中朝天顶的局部方向；它不是固定的天球北或地理北。越接近投影反点失真越大，远离当前视野并接近反点的星座不显示。

地平线以下的星点仍展示以帮助理解完整图案，并在标题处标注数量；白天与暮光也会提示可见性。高度不考虑地形、大气消光和天气，太阳高度是近似值。昼间图形并不表示星点肉眼可见。

## 精度边界和艺术效果

这是科普图鉴的**近似几何位置**，并非精密星历或导航设备：未计算恒星自行、视差、周日/周年光行差、章动、大气折射、地形遮挡及星等随时间的变化。J2000 星表原始坐标按 0.001 小时及 0.001 度存储，当前的恒星时与岁差采用近似计算。无坐标网格、天顶和地平线显示；请勿用图像直接进行精确测量或实际导航。

- 初次进入图鉴时按以上基准位置呈现。单独拖动恒星会改变显示位置及连线；拖动空白或启用「视差体验」会加入按星名生成的虚构深度，**该深度不代表真实距离**。
- 「归位星图」清除所有手动位移并关闭视觉视差，使画面回到该次打开页面时的计算基准。切换星座不会清除手动位移，刷新页面会按新的打开时间重新计算。
- 星座连线是项目自行选择的辨认线，国际天文学联合会（IAU）定义的是星座区域和边界，不定义唯一的连线图案：[IAU 星座说明](https://iauarchive.eso.org/public/themes/constellations/)。
- 页面背景 Canvas 使用 HYG v4.0 的 8,920 条 6.5 等及更亮的星表记录，在同一地点和时刻投影，固定朝向南方；画布内只绘制几何地平线上且在视野范围内的星点。背景与聚焦于所选星座的图鉴使用不同视野，不要求星点逐像素重合。
- 银河柔光与程序生成的云雾、暗尘纹理大致按照原 WebP 的构图呈左下至右上分布，云雾缓慢流动是艺术动画；它不代表该时刻真实的银河平面。颜色、亮度和尘带细节是艺术处理，并非银河的实测照片或亮度图。银河与星表恒星分层，动画不改变后者的观测位置。背景夜色与恒星始终显示，即使实际是白天；实际可见性要参考图鉴的白天及地平线提示。首页和结尾的装饰星座、流光、地平线上初升的太阳与观星指南插图仍是示意；底部日出不代表该观测时刻太阳的真实位置。

## 星表核验

2026-12-05 将项目 `SKY_STARS` 的 **454 条记录逐条与 HYG v4.0** 对照，结果在 [逐条核验表](data/star-catalogue-audit.csv)。HYG 是 Hipparcos、Yale Bright Star 和 Gliese 等资料的整理汇编，不证明项目原始数值就是从 HYG 取得的；项目原始数据的来源与录入过程仍不详。

- 对照文件：[HYG v4.0 压缩星表](https://github.com/astronexus/HYG-Database/blob/main/hyg/CURRENT/hygdata_v40.csv.gz)，作者 David Nash / Astronexus。下载文件 SHA-256：`8e3ff9e67445e558a759b117910850cff1b1d4d492f45f715c2ee2db3d869bac`。
- HYG v4.0 采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)；核验表、背景星表子集及据其字段生成的标识数据包含经筛选、比较的 HYG 内容，保留同一署名与相同方式共享许可。来源文件及许可证见 [HYG 仓库](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT)。
- 183 条按星表专名、257 条按星座及 Bayer 标识、14 条按文献核对的别名与 HIP 编号匹配。最后 14 条的身份来源逐行记录在 CSV 中；同名或未带分量的记录匹配最近的候选，不能代替逐颗多星分量的专业复核。
- 表格保留项目值、HYG 值、HIP、匹配方法、近似坐标差、星等差、光谱差及审阅标记。坐标差采用局部近似，并非严格球面角距。阈值：坐标差大于 0.02°、星等差大于 0.1 等、光谱首字母不一致。`no_threshold_difference` 只表示未超过这些阈值，**不表示所有数值精确或身份、文字介绍都经人工认证**。
- 本次发现并修正 Eri.kappa、Lup.zeta、Cen.nu 的赤经；也将 Mintaka、Alnitak、Meissa、Hatysa 的简化主星光谱类别改为 O。三条坐标可分别对照 [κ Eri](https://sky-map.org/starview?locale=PL&object_id=860&object_name=HIP+11407&object_type=1)、[ζ Lup](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=zet+Lup)、[ν Cen](https://simbad.idia.ac.za/simbad/sim-id?Ident=%403421323&Name=%2A+nu.+Cen&submit=submit)；猎户座星例可对照 [Observatoire de la Côte d’Azur 教学资料](https://www.oca.eu/images/s_educ/fiches_pedagogiques/machine_constellations/Fiche_ENSEIGNANT_machine_a_constellations_ANNEXE_1.pdf) 和 HYG。
- 目前仍有 23 条简化光谱类别与 HYG 字段首字母不同、8 条视星等差大于 0.1；这些差异可能涉及分量、波段、变量或编目差异，不能单凭差异认定哪条正确。相关星点的信息栏会提示“资料存在差异”。需要后续逐项查原始文献和分量。星座神话、描述文字、星座连线没有逐条来源认证。

复现核验（先自行下载上述 HYG 文件）：

```sh
python3 scripts/audit_star_catalogue.py /path/to/hygdata_v40.csv.gz
python3 scripts/generate_star_traits.py /path/to/hygdata_v40.csv.gz
python3 scripts/build_background_catalogue.py /path/to/hygdata_v40.csv.gz
node tests/observed-chart.mjs
npm run build
```

## 变星和多星标识

图鉴星点旁的「变」表示 HYG `var` 字段有变星标识，亮度并非固定；「双」表示 HYG 光谱字段带 `SB`（光谱双星），或下述少量另外核验的多星系统。这是**有限的资料标记，不是完整分类**：未标记不能说明恒星不是变星或多星系统。视星等仍为静态近似值，不会模拟实时光变；标记不表示肉眼一定能看出变光或分辨伴星。

额外核验的多星系统：轩辕十四 Regulus（[Astronomy](https://www.astronomy.com/observing/bright-treasures-in-the-constellation-leo/)）、Algieba（[NASA 夜空观测卡](https://nightsky.jpl.nasa.gov/media/documents/resources/ObserverCardsRed1.pdf)）、天狼星 Sirius（[NASA](https://science.nasa.gov/resource/whats-up-march-2020-video/)）、北河二 Castor（[NASA](https://science.nasa.gov/solar-system/skywatching/night-sky-network/gemini-constellation/)）、大陵五 Algol（[NASA](https://science.nasa.gov/solar-system/skywatching/night-sky-network/spooky-stargazing/)）。Algol 同时具有两种标记。HYG 字段说明见[星表说明](https://github.com/kiloquad/__HYG-Database/blob/master/README.md)。
