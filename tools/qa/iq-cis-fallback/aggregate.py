#!/usr/bin/env python3
import json, pathlib, sys, collections, hashlib, statistics
from fractions import Fraction
D=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/bonk-iq-ffa-fallback/full')
ORDER=[10991,85108,159225,20261230,32413,77421]
def read(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def add(a,k,n=1):a[k]=a.get(k,0)+n
def merge_dict(a,b):
    for k,v in b.items():a[k]=a.get(k,0)+v
def klass_row():return collections.Counter()
def group_metrics():
    return {'base':collections.defaultdict(klass_row),'candidate':collections.defaultdict(klass_row),'paired':collections.defaultdict(klass_row)}
classes,heroes=group_metrics(),group_metrics()
forms={'base':collections.defaultdict(klass_row),'candidate':collections.defaultdict(klass_row)}
jackpot={'base':{},'candidate':{}}
pair_rows=[];seed_rows=[];raw_hash={};human={v:collections.Counter() for v in ['base','candidate']}
def jf(r,v):
    if r['jackpot'] is None:return
    j=jackpot[v]
    for k,n in r['jackpot'].items():
        if isinstance(n,dict):merge_dict(j.setdefault(k,{}),n)
        elif isinstance(n,bool):add(j,k+'ActorExposures',int(n))
        else:add(j,k,n)
    add(j,'actors',1)
    for k,n in r['ordinaryItemSlotsConsumed'].items():add(j.setdefault('ordinaryItemSlotsConsumed',{}),k,n)
    add(j,'shieldLowered',r['shieldLowered'])
    add(j,'ownBombEscapeCalls',r['ownBombEscape']['calls'])
    add(j,'ownBombEscapeTrueReturns',r['ownBombEscape']['trueReturns'])
    add(j,'shootBackCalls',r['shootBack']['calls'])
    add(j,'shootBackSuccess',r['shootBack']['success'])
def metrics(dst,key,r,deaths):
    a=dst[key]
    for k in ['kills','deaths','assists']:add(a,k,r[k])
    add(a,'exposures',1);add(a,'rankSum',r['rank']);add(a,'winnerExposures',int(r['win']));add(a,'dashSuccess',r['dash']['success']);add(a,'dashAttempts',r['dash']['calls'])
    add(a,'escapeDashSuccess',r['dash']['escapeSuccess']);add(a,'escapeDashAttempts',r['dash']['escapeCalls']);add(a,'dashSpent',r['dash']['spent'])
    add(a,'deathsWithStamina',r['deathsWithStamina'])
    ds=[x for x in deaths if x['stamina']>=1]
    assert len(ds)==r['deathsWithStamina'],(r['actor'],len(ds),r['deathsWithStamina'])
    constrained=[x for x in ds if x['root'] or x['stun'] or x['paralyze']]
    add(a,'deathsStamWithObservedCC',len(constrained));add(a,'deathsStamNoObservedCC',len(ds)-len(constrained))
    for flag in ['root','stun','paralyze','flee']:add(a,'deathsStamFlag'+flag.capitalize(),sum(bool(x[flag]) for x in ds))
    add(a,'rangedStarts',r['attacks']['rangedStarts']);add(a,'rangedWhileFlee',r['attacks']['rangedWhileFlee'])
    add(a,'shootBackCalls',r['shootBack']['calls']);add(a,'shootBackSuccess',r['shootBack']['success']);add(a,'shieldLowered',r['shieldLowered'])
    add(a,'castSuccess',r['cast']['success'])
    add(a,'basicAttackSuccess',r['attacks']['success'])
def paired_metric(g,key,a,b):
    m=g[key];add(m,'pairs',1);kd=b['kills']-a['kills'];rd=a['rank']-b['rank']
    add(m,'killDelta',kd);add(m,'rankImproved' if rd>0 else 'rankWorsened' if rd<0 else 'rankEqual',1)
    add(m,'killImproved' if kd>0 else 'killWorsened' if kd<0 else 'killEqual',1)
    add(m,'officialWinDelta',int(b['win'])-int(a['win']))
    if kd==0:
        ka=Fraction(a['kills']+a['assists'],max(1,a['deaths']));kb=Fraction(b['kills']+b['assists'],max(1,b['deaths']))
        add(m,'equalKillKdaComparisons',1)
        add(m,'sameKillsKdaImproved' if kb>ka else 'sameKillsKdaWorsened' if kb<ka else 'sameKillsKdaEqual',1)
        add(m,'sameKillsKdaDeltaSum',float(kb-ka))
seed_order=[s for s in ORDER if (D/f'pair-{s}.json').is_file()]
for seed in seed_order:
    pp=D/f'pair-{seed}.json';p=read(pp)
    if not p['complete']:continue
    reports={}
    for v in ['base','candidate']:
        fp=D/f'{v}-{seed}.json';r=read(fp);reports[v]=r
        assert r['complete'] and r['time']==360 and r['ticks']==10800 and r['initialHash']==p['initialHash'],(seed,v)
        assert len(r['actors'])==10 and sum(x['isBot'] for x in r['actors'])==9
        assert r['botBlob']==('32d57f7b5e6d979c54e532197d277399f9f00f06' if v=='base' else 'c0eb16be647e46967eaeed410cf4dfe5d51f8f42')
        assert not (D/f'{v}-{seed}.stderr').read_text()
        raw_hash[fp.name]=sha(fp)
        for a in r['actors']:
            de=[e for e in r['events'] if e['type']=='death' and e['actor']==a['actor']]
            assert len(de)==a['deaths']
            if not a['isBot']:
                add(human[v],'exposures',1);add(human[v],'wins',int(a['win']))
                for k in ['kills','deaths','assists']:add(human[v],k,a[k])
                continue
            metrics(classes[v],a['baseClass'],a,de);metrics(heroes[v],a['baseHero'],a,de)
            for f,st in a['forms'].items():
                dst=forms[v][f];add(dst,'actors',1)
                for k in ['seconds','aliveSeconds','kills','deaths','assists']:add(dst,k,st[k])
            jf(a,v)
    x,y=reports['base'],reports['candidate']
    assert x['initial']==y['initial']
    for a,b in zip(x['actors'],y['actors']):
        assert a['actor']==b['actor'] and a['baseHero']==b['baseHero'] and a['baseClass']==b['baseClass']
        if not a['isBot']:continue
        paired_metric(classes['paired'],a['baseClass'],a,b)
        paired_metric(heroes['paired'],a['baseHero'],a,b)
        pair_rows.append({'seed':seed,'actor':a['actor'],'baseClass':a['baseClass'],'hero':a['baseHero'],
             'base':{k:a[k] for k in ['kills','deaths','assists','rank','win','finalForm']},
             'candidate':{k:b[k] for k in ['kills','deaths','assists','rank','win','finalForm']},
             'sameKillKdaDelta':float(Fraction(b['kills']+b['assists'],max(1,b['deaths']))-Fraction(a['kills']+a['assists'],max(1,a['deaths']))) if a['kills']==b['kills'] else None})
    seed_rows.append({'seed':seed,'initialHash':p['initialHash'],'executionMs':p['executionMs'],
       'baseWinners':[r['baseHero'] for r in x['actors'] if r['win']],
       'candidateWinners':[r['baseHero'] for r in y['actors'] if r['win']],
       'actorsWithSameKdaRankWin':sum(all(a[k]==b[k] for k in ['kills','deaths','assists','rank','win']) for a,b in zip(x['actors'],y['actors'])),
       'jackpotPresent':any(a['baseHero']=='jackpot' for a in x['actors'])})
    raw_hash[pp.name]=sha(pp)
for group in [classes,heroes]:
    for v in ['base','candidate']:
        for k,a in group[v].items():
            a['meanRank']=a['rankSum']/a['exposures'];a['winRate']=a['winnerExposures']/a['exposures']
    for a in group['paired'].values():
        a['sameKillsKdaMeanDelta']=a['sameKillsKdaDeltaSum']/a['equalKillKdaComparisons'] if a['equalKillKdaComparisons'] else None
staticRanged={}
for v in ['base','candidate']:
    rows=[heroes[v][k] for k in ['marksman','windwalker','jackpot'] if k in heroes[v]]
    r=collections.Counter()
    for a in rows:
        for k,n in a.items():
            if k not in ['meanRank','winRate']:r[k]+=n
    if r['exposures']:
        r['meanRank']=r['rankSum']/r['exposures'];r['winRate']=r['winnerExposures']/r['exposures']
    staticRanged[v]=r
out={'schema':'cis-iq-ffa-aggregate-v1','nCompletePairs':len(seed_rows),'seeds':seed_rows,'botClass':classes,'botHero':heroes,'formEvents':forms,'jackpot':jackpot,'afkHuman':human,'staticRangedSubset':staticRanged,'pairedActorRows':pair_rows,'sha256':raw_hash}
(D/'aggregate.json').write_text(json.dumps(out,indent=2)+'\n')
def fmtpair(a,b,k,rounding=None):
    av,bv=a[k],b[k]
    if rounding is not None:av,bv=f'{av:.{rounding}f}',f'{bv:.{rounding}f}'
    return f'{av}→{bv}'
lines=['# Cis independent paired FFA check',f'Completed {len(seed_rows)}/6 paired 360s seeds; current web 10-player start, 9 bots + 1 AFK human.','No balance stat edits. Source bot candidate only; exact paired roster/map signatures. Results depend on actual simulated behaviors and sampled seed set; not human winrate.','## Class first (bot-only starting-class exposure)', '|Class|Exposure/version|K|D|A|Win exposures|Mean rank|Dash used|Deaths ≥1 stam (any observed CC / no observed CC)|Ranged starts while flee|Shoot-back success/calls|Equal kills only KDA (+/=/−)|','|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---|---|']
for k in ['frontliner','assassin','marksman']:
    if k not in classes['base']:continue
    a,b=classes['base'][k],classes['candidate'][k];v=classes['paired'][k]
    assert a['exposures']==b['exposures']==v['pairs']
    lines.append('|'+ '|'.join([k,str(a['exposures']),fmtpair(a,b,'kills'),fmtpair(a,b,'deaths'),fmtpair(a,b,'assists'),fmtpair(a,b,'winnerExposures'),fmtpair(a,b,'meanRank',2),fmtpair(a,b,'dashSuccess'),f"{a['deathsWithStamina']} ({a['deathsStamWithObservedCC']}/{a['deathsStamNoObservedCC']})→{b['deathsWithStamina']} ({b['deathsStamWithObservedCC']}/{b['deathsStamNoObservedCC']})",fmtpair(a,b,'rangedWhileFlee'),f"{a['shootBackSuccess']}/{a['shootBackCalls']}→{b['shootBackSuccess']}/{b['shootBackCalls']}",f"{v['sameKillsKdaImproved']}/{v['sameKillsKdaEqual']}/{v['sameKillsKdaWorsened']} (n={v['equalKillKdaComparisons']})"])+'|')
lines+=['','Win exposures are official rank 1; ties may create multiple winners. KDA compared only when paired actor kills exactly equal (n shown), never rank by class-average KDA. Deaths with stamina and no observed root/stun/paralyze do not prove a legal or safe dash was available (action/recovery, path and other restrictions not exhaustively captured).']
if staticRanged['base']['exposures']:
    a,b=staticRanged['base'],staticRanged['candidate']
    lines+=['','Static ranged subset (Penetrator, Windwalker, Jackpot; exclude Druid because actual branches can become melee, not redefining original class cohort): exposure '+str(a['exposures'])+'; K '+fmtpair(a,b,'kills')+', D '+fmtpair(a,b,'deaths')+', A '+fmtpair(a,b,'assists')+', wins '+fmtpair(a,b,'winnerExposures')+', mean rank '+fmtpair(a,b,'meanRank',2)+', ranged basic starts '+fmtpair(a,b,'rangedStarts')+', starts while fleeing '+fmtpair(a,b,'rangedWhileFlee')+'. This descriptive subset helps separate Druid transformation effects, not proof of balance.']
lines+=['## Individual heroes','|Hero|Exposure/version|K|D|A|Win exposures|Mean rank|Dash used|Deaths ≥1 stamina|Ranged starts while flee|Shoot-back success/calls|Equal kills KDA (+/=/−)|','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|']
for k in sorted(heroes['base']):
    a,b=heroes['base'][k],heroes['candidate'][k];v=heroes['paired'][k]
    lines.append('|'+ '|'.join([k,str(a['exposures']),fmtpair(a,b,'kills'),fmtpair(a,b,'deaths'),fmtpair(a,b,'assists'),fmtpair(a,b,'winnerExposures'),fmtpair(a,b,'meanRank',2),fmtpair(a,b,'dashSuccess'),fmtpair(a,b,'deathsWithStamina'),fmtpair(a,b,'rangedWhileFlee'),f"{a['shootBackSuccess']}/{a['shootBackCalls']}→{b['shootBackSuccess']}/{b['shootBackCalls']}",f"{v['sameKillsKdaImproved']}/{v['sameKillsKdaEqual']}/{v['sameKillsKdaWorsened']} (n={v['equalKillKdaComparisons']})"])+'|')
lines+=['','## Forms','|Form|Actors with time/event (base→candidate)|Time s|K|D|A|','|---|---:|---:|---:|---:|---:|']
for k in sorted(set(forms['base'])|set(forms['candidate'])):
    a,b=forms['base'].get(k,collections.Counter()),forms['candidate'].get(k,collections.Counter())
    lines.append('|'+ '|'.join([k,fmtpair(a,b,'actors'),fmtpair(a,b,'seconds',1),fmtpair(a,b,'kills'),fmtpair(a,b,'deaths'),fmtpair(a,b,'assists')])+'|')
lines+=['','Forms are engine-callback attribution (a kill may trigger XP/form change before callback); no form-level winrate because actors can switch forms.','## Jackpot decisions','|Reward|Roll starts|Ready|Consumed|Held on death|botCast calls|botCast succeeds|','|---|---:|---:|---:|---:|---:|---:|']
for r in ['bomb','sword','shield','banana-peel','magnet','giant-mushroom','morph-charm','chicken']:
    lines.append('|'+ '|'.join([r,*[f"{jackpot['base'].get(k,{}).get(r,0)}→{jackpot['candidate'].get(k,{}).get(r,0)}" for k in ['rollStarted','ready','consumed','deathHeld','botCastRewardCalls','botCastRewardSuccess']]])+'|')
lines+=['','Bomb guard calls/allowed: '+str([(v,jackpot[v].get('bombGuardCalls',0),jackpot[v].get('bombGuardAllowed',0)) for v in ['base','candidate']]),'Finish guard (candidate-only) calls/allowed: '+str([(v,jackpot[v].get('finishGuardCalls',0),jackpot[v].get('finishGuardAllowed',0)) for v in ['base','candidate']]),'Ordinary shield-lowering counts: '+str([(v,jackpot[v].get('shieldLowered',0)) for v in ['base','candidate']]),'Calls are actual decision opportunities evaluated by the engine, not distinct item opportunities. Reward consumed is not proof of damage/hit. No automatic declaration of improvement from changed counts alone.','## Exact paired seeds and winners']
for r in seed_rows:lines.append(f"- {r['seed']} {r['initialHash']}: {r['baseWinners']}→{r['candidateWinners']}; {r['actorsWithSameKdaRankWin']}/10 exact same K/D/A/rank/win; Jackpot present={r['jackpotPresent']}")
lines+=['','Raw machine-readable files and SHA-256 listed in aggregate.json. Complete pair validation asserts exactly 10800 ticks / 360s / identical initial state / exact source bot blobs and empty stderr. Scope: Node/DOM-stub, normal map and core/item behavior, no no-core/no-item controlled variant. Not a client FPS result.']
(D/'REPORT.md').write_text('\n'.join(lines)+'\n')
print(f"Complete pairs {len(seed_rows)}; per version bot exposures {len(pair_rows)}")
for k in ['frontliner','assassin','marksman']:
    if k not in classes['base']:continue
    a,b=classes['base'][k],classes['candidate'][k];print(k,'n',a['exposures'],'K',a['kills'],b['kills'],'W',a['winnerExposures'],b['winnerExposures'],'rank',round(a['meanRank'],3),round(b['meanRank'],3))
