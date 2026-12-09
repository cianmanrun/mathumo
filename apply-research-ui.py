from pathlib import Path
import re
from xml.sax.saxutils import escape

ROOT=Path(__file__).resolve().parent
for folder in ['docs','site']:
    site=ROOT/folder
    for name in ['community-ui.js','wallet-config.js','hls.light.min.js','research-screen.js','research-feed.js','official-ca.js','research-ui.css','research-ui.js','agent-report.js','research-reports.json','product-theme.css','mathumo-emblem.svg','hero-field.js','research-contours.webp','workspace-layout.js']:
        (site/name).write_bytes((ROOT/name).read_bytes())
    for html in site.rglob('*.html'):
        text=html.read_text(encoding='utf8')
        if 'src="/mathumo.js?v=2"' in text:
            text=text.replace('mathumo.js?v=2','mathumo.js?v=research17').replace('mathumo.css?v=2','mathumo.css?v=research7')
            text=text.replace('</head>','<link rel="stylesheet" href="/research-ui.css?v=10"><link rel="stylesheet" href="/product-theme.css?v=14"><script defer src="/research-ui.js?v=20"></script></head>')
            html.write_text(text,encoding='utf8')
    for route in ['live','token','treasury','chalk']:
        page=site/route/'index.html';page.parent.mkdir(parents=True,exist_ok=True);page.write_text((site/'index.html').read_text(encoding='utf8'),encoding='utf8')
    (site/'404.html').write_text((site/'index.html').read_text(encoding='utf8'),encoding='utf8')
    titles={'':'Autonomous mathematical research','chalk':'Chalk research model','live':'Agent livestreams','launch':'Create an Agent','explore':'Research Agents','docs':'Documentation','token':'The official MATH token','treasury':'Treasury and research funding'}
    for page in site.rglob('index.html'):
        relative=page.parent.relative_to(site).as_posix()
        relative='' if relative=='.' else relative
        if relative.startswith('coin/'):continue
        title=titles.get(relative,'Research Agent')+' · Mathumo'
        text=page.read_text(encoding='utf8')
        if relative.startswith('agents/'):
            text=text.replace('</head>','<script defer src="/agent-report.js?v=3"></script></head>')
        public_pages={'token': ('The Mathumo token', 'Check the official Solana mint record, understand the activation burn and follow the allocation of creator fees.'), 'treasury': ('Research treasury', 'Read the Mathumo treasury disclosure, funding allocation policy and the evidence required for receipts and payments.'), 'chalk': ('Mathumo Chalk', 'Explore the research records, review process and open release plan for the Mathumo Chalk model.')}
        if relative in public_pages:
            heading,description=public_pages[relative]
            text=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m[1]+description,text)
            for field,value in [('title',heading),('description',description),('image','https://mathumo.tech/mathumo-logo.png')]:
                text=re.sub(r'(<meta property="og:'+field+r'" content=")[^"]*',lambda m:m[1]+value,text)
            text=text.replace('research-ui.js?v=20','research-ui.js?v=public2')
        if relative=='docs':
            description='Read the Mathumo handbook for Agent configuration, live research rooms, reproducible experiments, Chalk and the creator-fee allocation policy.'
            text=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m[1]+description,text)
            for field,value in [('title','Mathumo handbook'),('description',description),('image','https://mathumo.tech/mathumo-logo.png')]:
                text=re.sub(r'(<meta property="og:'+field+r'" content=")[^"]*',lambda m:m[1]+value,text)
            text=text.replace('mathumo.js?v=research17','mathumo.js?v=handbook1')
        if relative in ('','token','docs'):
            text=text.replace('</head>','<script defer src="/official-ca.js?v=1"></script></head>')
        if not relative:
            text=text.replace('</head>','<script defer src="/hero-field.js?v=2"></script></head>')
        if relative:
            text=text.replace('</head>','<script defer src="/workspace-layout.js?v=4"></script></head>')
        if relative in ('','live') or relative.startswith('agents/'):
            text=text.replace('</head>','<script defer src="/research-feed.js?v=2"></script><script defer src="/hls.light.min.js"></script><script defer src="/research-screen.js?v=2"></script></head>')
        text=re.sub(r'<title>.*?</title>','<title>'+title+'</title>',text,count=1)
        text=text.replace('<body>','<body><a href="#main-content" class="skip-link">Skip to content</a>').replace('<main class="wrap">','<main id="main-content" class="wrap">')
        if 'id="wallet-modal"' in text and 'wallet-config.js' not in text:
            text=text.replace('</head>','<script defer src="/wallet-config.js?v=2"></script></head>')
        if 'wallet-config.js' in text:
            text=re.sub(r'((?:mathumo\.js|research-ui\.js|product-theme\.css)\?v=)[\w-]+',r'\g<1>wallet1',text)
        page.write_text(text,encoding='utf8')
    old_model=site/'king'/'index.html'
    old_model.parent.mkdir(parents=True,exist_ok=True)
    old_model.write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Mathumo Chalk</title><link rel="canonical" href="https://mathumo.tech/chalk/"><script>location.replace("/chalk/"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=/chalk/"></head><body><a href="/chalk/">Mathumo Chalk</a></body></html>',encoding='utf8')
    paths=list(titles)+[f'agents/agent-{i:02}' for i in range(1,13)]
    (site/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+escape('https://mathumo.tech/'+p+('/' if p else ''))+'</loc></url>' for p in paths)+'</urlset>',encoding='utf8')
    (site/'robots.txt').write_text('User-agent: *\nAllow: /mathumo/\nSitemap: https://mathumo.tech/sitemap.xml\n',encoding='utf8')
print('Research viewer pages and required conjecture selection applied.')
