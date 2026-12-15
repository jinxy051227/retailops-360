from pathlib import Path
root=Path(__file__).resolve().parents[1]
demo=root/'demo'
html=(demo/'layout.html').read_text()
for key in ['engine','ui']:
    html=html.replace('/* '+key.upper()+' */',(demo/(key+'.js')).read_text())
assert '{!' not in html
(demo/'RetailOps360.html').write_text('<!DOCTYPE html>\n'+html)
page='<apex:page controller="RetailOpsBridge" showHeader="false" sidebar="false" standardStylesheets="false" applyHtmlTag="false" applyBodyTag="false" docType="html-5.0">\n'+html+'</apex:page>\n'
(root/'force-app/main/default/pages/RetailOpsDesk.page').write_text(page)
pilot=root/'pilot'
style=(demo/'layout.html').read_text().split('<style>')[1].split('</style>')[0]
classifier=(demo/'engine.js').read_text().split('const pad=')[0]
out=(pilot/'layout.html').read_text().replace('/* STYLE */',style).replace('/* ENGINE */',classifier).replace('/* PILOT */',(pilot/'client.js').read_text())
assert '{!' not in out
(root/'force-app/main/default/pages/RetailOpsPilotDesk.page').write_text(out)
