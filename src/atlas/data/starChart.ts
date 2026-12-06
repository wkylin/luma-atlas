import { SKY_STARS, type SkyClass } from "@/atlas/data/skyCatalogue";

export interface ChartStar { name: string; x: number; y: number; magnitude: number; spectralClass: SkyClass }
export interface ChartGroup { name: string; englishName: string; stars: ChartStar[]; edges: readonly (readonly [number, number])[] }

/** Key stars and conventional stick-figure connections; the Big Dipper is an asterism of Ursa Major. */
export const FIGURES: readonly { name: string; englishName: string; stars: readonly string[]; edges: readonly (readonly [number, number])[] }[] = [
  { name: "北斗七星（大熊座）", englishName: "Big Dipper · Ursa Major", stars: ["Dubhe", "Merak", "Phecda", "Megrez", "Alioth", "Mizar", "Alkaid"], edges: [[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]] },
  { name: "猎户座", englishName: "Orion", stars: ["Betelgeuse", "Bellatrix", "Mintaka", "Alnilam", "Alnitak", "Rigel", "Saiph"], edges: [[0,1],[0,4],[1,2],[2,3],[3,4],[2,5],[4,6]] },
  { name: "仙后座", englishName: "Cassiopeia", stars: ["Caph", "Schedar", "Navi", "Ruchbah", "Segin"], edges: [[0,1],[1,2],[2,3],[3,4]] },
  { name: "天鹅座", englishName: "Cygnus", stars: ["Deneb", "Sadr", "Albireo", "Fawaris", "Aljanah"], edges: [[0,1],[1,2],[3,1],[1,4]] },
  { name: "狮子座", englishName: "Leo", stars: ["Regulus", "Leo.eta", "Algieba", "Adhafera", "Rasalas", "Leo.eps", "Zosma", "Denebola", "Chertan"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,7],[7,8],[8,0],[6,8]] },
  { name: "双子座", englishName: "Gemini", stars: ["Castor", "Pollux", "Gem.tau", "Mebsuta", "Tejat", "Gem.upsilon", "Wasat", "Mekbuda", "Alhena"], edges: [[0,1],[0,2],[2,3],[3,4],[1,5],[5,6],[6,7],[7,8]] },
  { name: "天蝎座", englishName: "Scorpius", stars: ["Acrab", "Dschubba", "Fang", "Alniyat", "Antares", "Sco.tau", "Larawag", "Sco.mu1", "Sco.zeta2", "Sco.eta", "Sargas", "Sco.iota1", "Sco.kappa", "Shaula", "Lesath"], edges: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14]] },
  { name: "天琴座", englishName: "Lyra", stars: ["Vega", "Lyr.zeta1", "Sheliak", "Sulafat", "Lyr.delta2"], edges: [[0,1],[1,2],[2,3],[3,4],[4,1]] },
  { name: "金牛座", englishName: "Taurus", stars: ["Aldebaran", "Tau.theta2", "Tau.gamma", "Tau.delta1", "Ain", "Elnath", "Tau.zeta"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[0,6]] },
  { name: "御夫座", englishName: "Auriga", stars: ["Capella", "Menkalinan", "Aur.theta", "Elnath", "Hassaleh"], edges: [[0,1],[1,2],[2,3],[3,4],[4,0]] },
  { name: "大犬座", englishName: "Canis Major", stars: ["Sirius", "Mirzam", "CMa.iota", "CMa.omicron2", "Wezen", "Adhara", "Aludra"], edges: [[0,1],[0,2],[2,3],[3,4],[4,5],[4,6]] },
  { name: "巨蟹座", englishName: "Cancer", stars: ["Tarf", "Cnc.delta", "Cnc.gamma", "Acubens"], edges: [[0,1],[1,2],[1,3]] },
  { name: "室女座", englishName: "Virgo", stars: ["Zavijava", "Zaniah", "Porrima", "Minelauva", "Vindemiatrix", "Spica", "Heze"], edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,3]] },
  { name: "牧夫座", englishName: "Boötes", stars: ["Arcturus", "Izar", "Boo.delta", "Nekkar", "Seginus", "Boo.rho", "Muphrid"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6]] },
  { name: "北冕座", englishName: "Corona Borealis", stars: ["CrB.theta", "CrB.beta", "Alphecca", "CrB.gamma", "CrB.delta", "CrB.eps"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5]] },
  { name: "天鹰座", englishName: "Aquila", stars: ["Tarazed", "Altair", "Alshain", "Aql.delta", "Okab", "Aql.lambda", "Aql.eta", "Aql.theta"], edges: [[0,1],[1,2],[1,3],[3,4],[3,5],[2,6],[6,7]] },
  { name: "人马座", englishName: "Sagittarius", stars: ["Alnasl", "KausMedia", "KausAustralis", "Ascella", "Sgr.phi", "KausBorealis", "Nunki", "Sgr.tau"], edges: [[0,1],[0,2],[1,2],[2,3],[3,4],[4,1],[1,5],[5,4],[4,6],[6,7],[7,3]] },
  { name: "飞马座", englishName: "Pegasus", stars: ["Markab", "Scheat", "Alpheratz", "Algenib", "Homam", "Biham", "Enif"], edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[5,6]] },
  { name: "仙女座", englishName: "Andromeda", stars: ["Alpheratz", "And.delta", "Mirach", "Almach", "And.mu", "And.nu"], edges: [[0,1],[1,2],[2,3],[2,4],[4,5]] },
  { name: "英仙座", englishName: "Perseus", stars: ["Per.eta", "Per.gamma", "Mirfak", "Per.delta", "Per.nu", "Per.eps", "Per.xi", "Per.zeta", "Per.kappa", "Algol"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[2,8],[8,9]] },
  { name: "白羊座", englishName: "Aries", stars: ["Ari.41", "Hamal", "Sheratan", "Mesarthim"], edges: [[0,1],[1,2],[2,3]] },
  { name: "天秤座", englishName: "Libra", stars: ["Zubenelgenubi", "Zubeneschamali", "Lib.gamma", "Lib.sigma", "Lib.upsilon", "Lib.tau"], edges: [[0,1],[1,2],[2,0],[0,3],[2,4],[4,5]] },
  { name: "摩羯座", englishName: "Capricornus", stars: ["Algedi", "Dabih", "Cap.psi", "Cap.omega", "Cap.zeta", "DenebAlgedi", "Nashira", "Cap.theta"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,1]] },
  { name: "宝瓶座", englishName: "Aquarius", stars: ["Albali", "Sadalsuud", "Sadalmelik", "Sadachbia", "Aqr.zeta", "Aqr.eta", "Aqr.lambda", "Skat"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[4,6],[6,7]] },
  { name: "双鱼座", englishName: "Pisces", stars: ["Psc.gamma", "Psc.theta", "Psc.iota", "Psc.lambda", "Psc.kappa", "Psc.omega", "Psc.delta", "Psc.eps", "Psc.nu", "Alrescha", "Psc.omicron", "Psc.eta"], edges: [[0,1],[1,2],[2,3],[3,4],[4,0],[2,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11]] },
  { name: "蛇夫座", englishName: "Ophiuchus", stars: ["Rasalhague", "Oph.kappa", "YedPrior", "YedPosterior", "Oph.zeta", "Sabik", "Cebalrai", "Oph.theta", "Oph.nu"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[5,7],[5,8]] },
  { name: "武仙座", englishName: "Hercules", stars: ["Her.zeta", "Her.eta", "Her.pi", "Her.eps", "Kornephoros", "Sarin", "Rasalgethi", "Her.mu"], edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[3,5],[5,6],[2,7]] },
  { name: "鲸鱼座", englishName: "Cetus", stars: ["Menkar", "Kaffaljidhma", "Cet.delta", "Mira", "Baten", "Cet.tau", "Diphda", "Cet.iota", "Cet.eta", "Cet.theta", "Cet.lambda", "Cet.mu", "Cet.xi2", "Cet.nu"], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,4],[0,10],[10,11],[11,12],[12,13],[13,1]] },
  { name: "长蛇座", englishName: "Hydra", stars: ["Hya.delta", "Hya.sigma", "Hya.eta", "Hya.zeta", "Hya.eps", "Hya.theta", "Hya.iota", "Alphard", "Hya.upsilon1", "Hya.lambda", "Hya.mu", "Hya.nu", "Hya.xi", "Hya.gamma", "Hya.pi"], edges: [[0,1],[1,2],[2,3],[3,4],[4,0],[3,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14]] },
  { name: "南十字座", englishName: "Crux", stars: ["Acrux", "Gacrux", "Mimosa", "Imai"], edges: [[0,1],[2,3]] },
];

const catalogue = new Map(SKY_STARS.map(star => [star[0], star]));

/** Compose recognizable figures into a responsive decorative atlas; not a map of their true relative sky positions. */
export function createStarChart(width: number, height: number, viewportHeight = height): ChartGroup[] {
  const cols = width / viewportHeight < 1 ? 2 : 5;
  const rows = Math.ceil(FIGURES.length / cols);
  const insetX = Math.min(24, width * .045), insetY = Math.min(28, height * .045);
  const tileW = (width - insetX * 2) / cols, tileH = (height - insetY * 2) / rows;
  return FIGURES.map((figure, i) => {
    const source = figure.stars.map(name => {
      const star = catalogue.get(name);
      if (!star) throw new Error(`Star not found in catalogue: ${name}`);
      return star;
    });
    const avgDec = source.reduce((sum, star) => sum + star[2], 0) / source.length;
    const cosDec = Math.cos(avgDec * Math.PI / 180);
    const referenceRa = source[0][1];
    const projected = source.map(star => {
      const raOffset = (((star[1] - referenceRa + 12) % 24 + 24) % 24) - 12;
      return { star, x: -raOffset * 15 * cosDec, y: -star[2] };
    });
    const minX = Math.min(...projected.map(p => p.x)), maxX = Math.max(...projected.map(p => p.x));
    const minY = Math.min(...projected.map(p => p.y)), maxY = Math.max(...projected.map(p => p.y));
    const figureW = Math.max(1, maxX - minX), figureH = Math.max(1, maxY - minY);
    const scale = Math.min(tileW * .60 / figureW, tileH * .53 / figureH);
    const col = i % cols, row = Math.floor(i / cols);
    // Alternate positions within each cell, so neighboring constellations interleave without clipping.
    const shiftX = [-.17, .18, -.08, .16, -.18, .16, -.16, .07, -.17, .12];
    const shiftY = [-.16, .18, -.09, .16, -.16, .06, .18, -.16, .20, -.05, .14];
    const dx = shiftX[i % shiftX.length] * tileW;
    const dy = shiftY[i % shiftY.length] * tileH;
    const cx = insetX + (col + .5) * tileW + dx;
    const cy = insetY + (row + .5) * tileH + dy;
    const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
    return {
      name: figure.name, englishName: figure.englishName, edges: figure.edges,
      stars: projected.map(({ star, x, y }) => ({ name: star[0], x: (cx + (x - mx) * scale) / width, y: (cy + (y - my) * scale) / height, magnitude: star[3], spectralClass: star[4] })),
    };
  });
}
