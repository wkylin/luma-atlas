import csv,gzip,re,math,collections,sys
from pathlib import Path
s=open('src/atlas/data/skyCatalogue.ts').read().split('export const SKY_STARS')[1].split('];')[0]
stars=[(a,float(b),float(c),float(d),e) for a,b,c,d,e in re.findall(r'\["([^\"]+)",\s*([\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+),\s*"([OBAFGKM])"\]',s)]
with gzip.open(sys.argv[1], 'rt') as f:
 rows=[r for r in csv.DictReader(f) if r['ra'] and r['dec'] and r['mag'] and float(r['mag'])<7]
proper=collections.defaultdict(list); by=collections.defaultdict(list)
for r in rows:
 if r['proper']:proper[re.sub(r'[^a-z0-9]','',r['proper'].lower())].append(r)
 if r['bayer'] and r['con']:by[(r['con'].lower(),r['bayer'].lower().replace(' ','').replace('-',''))].append(r)
letters={'alpha':'alp','beta':'bet','gamma':'gam','delta':'del','epsilon':'eps','zeta':'zet','eta':'eta','theta':'the','iota':'iot','kappa':'kap','lambda':'lam','mu':'mu','nu':'nu','xi':'xi','omicron':'omi','pi':'pi','rho':'rho','sigma':'sig','tau':'tau','upsilon':'ups','phi':'phi','chi':'chi','psi':'psi','omega':'ome'}
# Alias identities checked independently; component choices are explicit where names are ambiguous.
aliases = {
 'Eri.upsilon3': ('20535', 'https://www.astrocosas.com.ar/estrella/beemim/'),
 'Tuc.beta': ('2484', 'https://en.wikipedia.org/wiki/Beta_Tucanae'),
 'Car.p': ('51576', 'https://news.sky-map.org/starview?locale=EN&object_id=439&object_name=HIP+51576&object_type=1'),
 'Car.q': ('50371', 'https://www.wikidata.org/wiki/Q973324'),
 'Regor': ('39953', 'https://simbad.u-strasbg.fr/simbad/sim-id?Ident=Gamma2+Velorum'),
 'Vel.N': ('46701', 'https://server6.sky-map.org/starview?locale=EN&object_id=398&object_name=HIP+46701&object_type=1'),
 'Vir.109': ('72220', 'https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=109+Vir'),
 'Sco.G': ('87261', 'https://en.wikipedia.org/wiki/G_Scorpii'),
 'Muhlifain': ('61932', 'https://www.wikidata.org/wiki/Q14226'),
 'Lyr.eps': ('91919', 'https://www.castfvg.it/stelle/multiple/lyr_epsilon_01.htm'),
 'Aqr.zeta': ('110960', 'https://simbad.cds.unistra.fr/simbad/sim-id?Ident=zeta+Aquarii'),
 'Ari.41': ('13209', 'https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=41+Arietis'),
 'Baten': ('8645', 'https://xing.fmi.uni-jena.de/mediawiki/index.php/Baten_Kaitos'),
 'Navi': ('4427', 'https://sky-map.org/starview?locale=EN&object_id=291&object_name=HIP+4427&object_type=1'),
}
by_hip = {r['hip']: r for r in rows if r['hip']}
results=[]
for name,ra,dec,mag,cls in stars:
 candidates=([by_hip[aliases[name][0]]] if name in aliases and aliases[name][0] in by_hip else proper.get(re.sub(r'[^a-z0-9]','',name.lower()),[])); mode='alias' if name in aliases else 'name'
 if not candidates and '.' in name:
  con,bayer=name.split('.',1); m=re.match(r'([a-z]+)(\d*)$',bayer)
  if m:
   key=(con.lower(),letters.get(m.group(1).lower(),m.group(1).lower())+m.group(2));candidates=by.get(key,[]);mode='bayer'
 def distance(r):
  x=(float(r['ra'])-ra+12)%24-12; return math.hypot(x*15*math.cos(math.radians(dec)),float(r['dec'])-dec)
 if candidates:
  r=min(candidates,key=distance);dist=distance(r)
  results.append((name,mode,dist,mag-float(r['mag']),cls,r['spect'],r['hip'],r['proper'],r['bf'],r['ra'],r['dec']))
 else:
  r=min(rows,key=distance);dist=distance(r)
  results.append((name,'pos' if dist<.05 else 'unmatched',dist,mag-float(r['mag']),cls,r['spect'],r['hip'],r['proper'],r['bf'],r['ra'],r['dec']))
out = Path('docs/data/star-catalogue-audit.csv')
with out.open('w', newline='', encoding='utf-8') as f:
 writer = csv.writer(f)
 writer.writerow(['project_name','match_method','hip','hyg_name','hyg_designation','project_ra_hours','project_dec_deg','hyg_ra_hours','hyg_dec_deg','separation_deg_approx','project_mag','hyg_mag','project_spectral_class','hyg_spectrum','review','identity_source'])
 for original, result in zip(stars, results):
  name,ra,dec,mag,cls=original
  _,mode,distance,mag_delta,_,spectrum,hip,proper,bf,hyg_ra,hyg_dec=result
  flags=[]
  if mode == 'pos': flags.append('identity_candidate_only')
  if mode == 'unmatched': flags.append('unmatched')
  if distance > .02: flags.append('coordinate_difference')
  if abs(mag_delta) > .1: flags.append('magnitude_difference')
  if spectrum and cls != spectrum[0] and spectrum[0] in 'OBAFGKM': flags.append('spectrum_difference_check_component')
  writer.writerow([name,mode,hip,proper,bf,ra,dec,hyg_ra,hyg_dec,round(distance,5),mag,round(mag-mag_delta,2),cls,spectrum,';'.join(flags) or 'no_threshold_difference',aliases.get(name, ('', 'https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT'))[1]])
print('Compared', len(results), 'entries:', dict(collections.Counter(r[1] for r in results)))
print('Report:', out)
