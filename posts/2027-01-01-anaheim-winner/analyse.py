import gzip,json,collections as C
L=[json.loads(l) for l in gzip.open('/mnt/project-files/instagram/2026-12-31-nobody-hurt/with-injuries-raw.jsonl.gz','rt')]
L.sort(key=lambda d:d['seed'])
print(len(L),[r['v'] for r in L[0]['rounds']]);print([x[0] for x in L[0]['rounds'][0]['races']])
def win(r):
    m=[x for x in r['races'] if 'main' in x[0].lower()] or r['races'][-1:]
    return m[-1][1][0]
def pos(r,n):
    t=[x[0] for x in r['top']]; return t.index(n)+1 if n in t else 99
for a,b in((1,100),(101,200),(1,200)):
    S=[d for d in L if a<=d['seed']<=b]
    W=C.Counter();T=C.Counter();TT=C.Counter();where=C.defaultdict(C.Counter)
    for d in S:
        r=d['rounds'];w=r[0]['top'][0][0];ch=r[-1]['top'][0][0]
        W[w]+=1;TT[ch]+=1;T[w]+=w==ch;where[ch][pos(r[0],ch)]+=1
    print(a,b,'A1 winner champ',sum(T.values()),{k:(v,T[k],round(T[k]/v,2),'titles',TT[k]) for k,v in W.items()})
    print('  A1 pos of champ',sorted(sum(where.values(),C.Counter()).items()),{k:sorted(v.items()) for k,v in where.items()})
    for n in (1,3,5,9,12,14,16):
        print('   leader after',n,'champ',sum(d['rounds'][n-1]['top'][0][0]==d['rounds'][-1]['top'][0][0] for d in S),end=';')
    print()
print('worst A1 champs')
X=[]
for d in L:
    r=d['rounds'];ch=r[-1]['top'][0][0];m=r[0]['races'][-1][1]
    p=m.index(ch)+1 if ch in m else 99
    X.append((p,d['seed'],ch,r[-1]['top'][:3],max((x['top'][0][1]-dict(x['top']).get(ch,0),i+1) for i,x in enumerate(r))))
for x in sorted(X,reverse=True)[:14]:print(x)
print('=====193')
for s in (193,):
    d=[x for x in L if x['seed']==s][0]
    for i,r in enumerate(d['rounds']):
        m=r['races'][-1][1]; t=dict(r['top'])
        print(i+1,r['v'],'win',m[0],{n.split()[0]:(m.index(n)+1 if n in m else '-',t.get(n)) for n in('Hunter Lawrence','Jett Lawrence','Ken Roczen','Haiden Deegan','Cooper Webb')},r['top'][0],r['inj'])
JW=[d for d in L if d['rounds'][0]['top'][0][0]=='Jett Lawrence']
OW=[d for d in L if d['rounds'][0]['top'][0][0]!='Jett Lawrence']
assert all(win(d['rounds'][0])==d['rounds'][0]['top'][0][0] for d in L)
ch=lambda d:d['rounds'][-1]['top'][0][0]
s=[d for d in L if d['seed']==193][0]
tot=lambda r,n:dict(r['top']).get(n,0)
out=dict(jett=[int(ch(d)=='Jett Lawrence') for d in JW],other=[int(ch(d)==d['rounds'][0]['top'][0][0]) for d in OW],seed=193,
 rounds=[dict(hunter=tot(r,'Hunter Lawrence'),jett=tot(r,'Jett Lawrence'),roczen=tot(r,'Ken Roczen')) for r in s['rounds']],venues=[r['v'] for r in s['rounds']])
print(sum(out['jett']),len(out['jett']),sum(out['other']),len(out['other']))
json.dump(out,open('/tmp/reel-a1/src/data/a1.json','w'))
