Savepoint pilotStart = Database.setSavepoint();
String k = EncodingUtil.convertToHex(Crypto.generateAesKey(128));
try {
    Id rid = RetailOpsPilot.openCase(k,'サーモンの在庫確認','Seafood','Product Inquiry',false);
    System.assertEquals(rid,(Id)RetailOpsPilot.openCase(k,'サーモンの在庫確認','Seafood','Product Inquiry',false));
    System.assertEquals(0,RetailOpsBridge.counts(new List<Id>{rid})[0]);
    String lastVersion;
    for(String op : new List<String>{'raise','handoff','note','finish'}){
        Map<String,Object> result=(Map<String,Object>)JSON.deserializeUntyped(RetailOpsPilot.board(false));
        String rev;
        for(Object raw : (List<Object>)result.get('items')){
            Map<String,Object> item=(Map<String,Object>)raw;
            if((String)item.get('id')==String.valueOf(rid)) rev=(String)item.get('version');
        }
        System.assertNotEquals(null,rev);
        if(op=='handoff'){
            System.assertEquals(1,RetailOpsBridge.counts(new List<Id>{rid})[0]);
            Boolean blocked=false;
            try{ RetailOpsPilot.changeCase(rid,lastVersion,'note','stale'); }
            catch(RetailOpsPilot.PilotException e){ blocked=true; }
            System.assert(blocked);
        }
        RetailOpsPilot.changeCase(rid,rev,op,'UAT '+op);
        lastVersion=rev;
    }
    System.assertEquals(0,RetailOpsBridge.counts(new List<Id>{rid})[0]);
    System.assert([SELECT IsClosed FROM Case WHERE Id=:rid].IsClosed);
    System.assertEquals(5,[SELECT count() FROM CaseComment WHERE ParentId=:rid]);
    System.assertEquals(1,[SELECT count() FROM Task WHERE WhatId=:rid AND IsClosed=true]);
} finally { Database.rollback(pilotStart); }
String title='[ROPS-UAT] '+k;
System.assertEquals(0,[SELECT count() FROM Case WHERE Subject=:title]);
