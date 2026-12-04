"""Build a portable, page-addressable HTML overview from its publication source."""
from argparse import ArgumentParser
import base64
from copy import deepcopy
from pathlib import Path
from urllib.parse import urljoin
from lxml import etree, html

ORIGIN = 'https://kirtusj.github.io'
CSS = """
*{box-sizing:border-box}html{scroll-padding-block-start:1rem}body{margin:0;background:#fff;color:#191919;font:1.05rem/1.6 system-ui,sans-serif}
main,body>header{width:min(100% - 2rem,49rem);margin:auto}body>header{padding:1.4rem 0;border-bottom:1px solid #777}
a{color:inherit;text-underline-offset:.17em;overflow-wrap:anywhere}a:focus-visible,[tabindex]:focus-visible{outline:3px solid currentColor;outline-offset:3px}
h1,h2,h3{line-height:1.2;text-wrap:balance}h1{font-size:clamp(2.2rem,6vw,3.7rem);margin:.5rem 0}h2{font-size:clamp(1.55rem,4vw,2.3rem)}h3{margin:1.5rem 0 .4rem}
section{padding:1.5rem 0 2rem;border-bottom:1px solid #aaa}p{max-width:72ch}figure{margin:1rem 0}img{max-width:100%;height:auto;display:block}.plate{max-height:24rem;object-fit:contain;object-position:left}.roster,.details{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(15rem,100%),1fr));gap:1.2rem}.joint img{max-height:26rem}
figcaption{margin-top:.4rem}.toc a,.toc-links a{display:flex;align-items:baseline;gap:.6rem;justify-content:space-between;padding:.4rem 0;border-bottom:1px solid #ccc}
tr:target{outline:2px solid currentColor;outline-offset:-2px}aside{margin:2rem 0}table{border-collapse:collapse;width:100%;font-size:.94rem}caption{text-align:left;font-weight:650;padding:.45rem 0}th,td{padding:.5rem;text-align:left;vertical-align:top;border-bottom:1px solid #aaa}th{border-bottom:2px solid #555}.table-wrap{max-width:100%;overflow:auto}
footer,.running{display:none}.page-label,.locline,.subcode,.series,.pub-address,.paper-id{font-size:.9rem}.page-label{font-weight:650}.paper-id span,.pub-address a{display:inline-block;margin-right:.55rem}.subcode{margin-right:.45rem}.word{font-family:Georgia,serif;font-weight:400}
.narrow{font-size:.92rem}@media(min-width:45rem){.narrow{display:none}}@media print{body>header{display:none}section{break-before:page}body{font-size:11pt}.table-wrap{overflow:visible}}
"""

def attach_evidence(result, portal, is_brand):
    """Resolve the two citations locally and keep the published provenance visible."""
    namespace = ORIGIN + '/scarlett/publications/acr/'
    source_dir = portal/'publications/acr'
    reference = html.parse(str(source_dir/'index.html'), parser=html.HTMLParser(encoding='utf-8'))
    canonical, = reference.xpath('//table[tbody/tr[@id="D1"]]')
    ids = ['R1', 'R2', 'D1']
    if canonical.xpath('./tbody/tr/@id') != ids:
        raise ValueError('The West Hall decision table needs editorial review')
    main = result.find('body/main')
    supplement = etree.SubElement(main,'aside',id='companion-evidence',attrib={'aria-labelledby':'evidence-heading'})
    etree.SubElement(supplement,'h2',id='evidence-heading').text = 'West Hall source records for proof B'
    etree.SubElement(supplement,'p').text = ('Companion material for the fictional catalogue case. The placement map and check register were frozen at 09:00 UTC on 3 December 2026. The later assessment and release decision are recorded separately in the ACR overview on printed page 9.')
    if is_brand:
        table = deepcopy(canonical)
        wrap = etree.SubElement(supplement,'div',{'class':'table-wrap','tabindex':'0','role':'region','aria-label':table.findtext('caption')})
        wrap.append(table)
    else:
        table, = main.xpath('.//section//table[tbody/tr/th[contains(.,"D1")]]')
    def cells(row):
        return [' '.join(''.join(c.itertext()).split()) for c in row]
    if [cells(r) for r in table.xpath('.//tr')] != [cells(r) for r in canonical.xpath('.//tr')]:
        raise ValueError('The issued decision rows disagree with the public reference')
    for tr,key in zip(table.xpath('./tbody/tr'),ids,strict=True):
        tr.set('id',key)
        tr.set('tabindex','-1')
    for key in ['R2','D1']:
        original = namespace+'#'+key
        citation, = main.xpath('./section//a[@href=$url]',url=original)
        citation.set('href','#'+key)
        citation.set('data-source',original)
    etree.SubElement(supplement,'p').text = 'Download the two CSV files to compare the photograph, intended use and words recorded for each check. The files are included in this HTML copy.'
    files = etree.SubElement(supplement,'ul')
    for name, label in [('pm-2-placements.csv','Placement map PM-2'),('ir-7-checks.csv','Check register IR-7')]:
        original = namespace+'evidence/'+name
        payload = (source_dir/'evidence'/name).read_bytes()
        targets = main.xpath('./section//a[@href=$url]',url=original)
        if len(targets) != (0 if is_brand else 1):
            raise ValueError('Unexpected source register references: '+name)
        item = etree.SubElement(files,'li')
        local = etree.SubElement(item,'a')
        local.text = label+' (CSV)'
        for target in [local,*targets]:
            target.set('href','data:text/csv;base64,'+base64.b64encode(payload).decode('ascii'))
            target.set('download',name)
            target.set('data-source',original)
        local.tail = ' · '
        etree.SubElement(item,'a',href=original).text = 'Published '+label+' online'
    p = etree.SubElement(supplement,'p')
    if not is_brand:
        etree.SubElement(p,'a',href='#R2').text = 'Assessment and release decision on printed page 9'
        p[-1].tail = ' · '
    etree.SubElement(p,'a',href=namespace+'#AC-09').text = 'Published decision register online'

def build(source, portal, code, title):
    doc = html.parse(str(source), parser=html.HTMLParser(encoding='utf-8'))
    result = html.fromstring('<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><header></header><main id="overview"></main></body></html>')
    head = result.find('head')
    etree.SubElement(head,'title').text = title + ' · HTML reading copy'
    etree.SubElement(head,'style').text = CSS
    if title.startswith('Scarlett'):
        fonts = portal/'assets/identity/type'
        data = base64.b64encode((fonts/'LibreBodoni-Regular.ttf').read_bytes()).decode('ascii')
        head.find('style').text += "@font-face{font-family:Bodoni;src:url(data:font/ttf;base64,"+data+") format('truetype');font-weight:400}.word{font-family:Bodoni,serif}"
        etree.SubElement(result.find('body'),'template',id='font-licence').text=(fonts/'OFL.txt').read_text(encoding='utf8')
    bar = result.find('body/header')
    etree.SubElement(bar,'strong').text = title
    p = etree.SubElement(bar,'p')
    p.text = 'This reading copy includes the text and illustrations for printed copy ' + code + '. Page references follow the PDF. Links to external records require an internet connection.'
    if doc.xpath('//section//table'):
        etree.SubElement(bar,'p',{'class':'narrow'}).text = 'On a small screen, scroll across a wide table to see its remaining columns. With a keyboard, focus the table and use the arrow keys.'
    record = ORIGIN + '/scarlett/p/' + code + '/'
    etree.SubElement(bar,'a',href='#overview').text = 'Read the overview'
    for label, href in [('Publication record and notices',record),('Citable PDF',record+'reading-copy.pdf')]:
        bar[-1].tail = ' · '
        etree.SubElement(bar,'a',href=href).text = label
    pages = doc.xpath('//main//section[not(ancestor::section)]')
    if not pages:
        raise ValueError('No publication pages found')
    for number, node in enumerate(pages,1):
        section = deepcopy(node)
        result.find('body/main').append(section)
        label = html.Element('p',{'class':'page-label','id':'printed-page-'+str(number)})
        label.text = f'Printed page {number} of {len(pages)}'
        section.insert(0,label)
        for tag in section.iter():
            tag.attrib.pop('style',None)
        for a in section.xpath('.//a[@href]'):
            href = a.get('href')
            if not href.startswith('#'):
                a.set('href',urljoin(record,href))
        for img in section.xpath('.//img'):
            src = img.get('src','')
            if not src.startswith('data:image/'):
                if not src.startswith('/scarlett/'):
                    raise ValueError('Unexpected image address '+src)
                asset = (portal/src[len('/scarlett/'):]).resolve()
                if not asset.is_relative_to(portal.resolve()):
                    raise ValueError('Image outside publication directory')
                data = asset.read_bytes()
                mime = {'.png':'png','.webp':'webp','.jpg':'jpeg','.svg':'svg+xml'}[asset.suffix.lower()]
                img.set('src','data:image/'+mime+';base64,'+base64.b64encode(data).decode('ascii'))
        for i,t in enumerate(section.xpath('.//table'),1):
            caption = ' '.join(t.xpath('string(caption)').split())
            wrap = html.Element('div',{'class':'table-wrap','tabindex':'0','role':'region','aria-label':caption or f'Table {i} on printed page {number}'})
            t.addprevious(wrap)
            wrap.append(t)
    attach_evidence(result, portal, title.startswith('Scarlett'))
    ids=result.xpath('//@id')
    if len(set(ids)) != len(ids) or any(h[1:] not in ids for h in result.xpath('//a[starts-with(@href,"#")]/@href')):
        raise ValueError('Ambiguous or unresolved document reference')
    return html.tostring(result, encoding='utf-8', method='html', doctype='<!DOCTYPE html>')

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    for key in ('source','portal','output'):
        parser.add_argument(key,type=Path)
    parser.add_argument('code')
    parser.add_argument('title')
    args=parser.parse_args()
    args.output.write_bytes(build(args.source,args.portal,args.code,args.title))
