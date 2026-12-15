// Developer Edition only. Count linked callbacks, then roll back all changes.
Savepoint sp = Database.setSavepoint();
List<Case> samples = new List<Case>{
    new Case(Subject='Demo A', Priority='High', Issue_Category__c='Out of Stock', Origin='Phone'),
    new Case(Subject='Demo B', Priority='Medium', Issue_Category__c='Complaint', Origin='Phone'),
    new Case(Subject='Demo C', Priority='High', Issue_Category__c=null, Origin='Phone'),
    new Case(Subject='Demo D', Priority='High', Issue_Category__c='Other', Origin='Phone')
};
List<String> results = new List<String>();
try {
    insert samples;
    for (Integer phase = 0; phase < 2; phase++) {
        if (phase == 1) {
            for (Case c : samples) c.Subject += ' updated';
            update samples;
        }
        Map<Id,Integer> counts = new Map<Id,Integer>();
        for (Case c : samples) counts.put(c.Id, 0);
        for (Task t : [SELECT WhatId FROM Task WHERE WhatId IN :samples
                       AND Subject = '売場確認・お客様への折り返し']) {
            counts.put(t.WhatId, counts.get(t.WhatId) + 1);
        }
        List<String> row = new List<String>();
        for (Case c : samples) row.add(String.valueOf(counts.get(c.Id)));
        results.add(String.join(row, ','));
    }
} finally {
    Database.rollback(sp);
}
System.assertEquals(0, [SELECT COUNT() FROM Case WHERE Id IN :samples]);
System.assertEquals('1,0,0,1 / 1,0,0,1', String.join(results, ' / '), 'Created / updated');
