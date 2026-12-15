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
