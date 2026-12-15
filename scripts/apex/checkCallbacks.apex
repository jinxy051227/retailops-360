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
    for (Integer phase = 0; phase < 6; phase++) {
        if (phase == 1) {
            for (Case c : samples) c.Subject += ' updated';
        } else if (phase == 2) {
            samples[1].Priority = 'High';
            samples[2].Issue_Category__c = 'Product Inquiry';
        } else if (phase == 3) {
            samples[0].Priority = 'Medium';
            samples[3].Issue_Category__c = null;
        } else if (phase == 4) {
            samples[0].Priority = 'High';
            samples[3].Issue_Category__c = 'Other';
        } else if (phase == 5) {
            for (Case c : samples) c.Subject += ' again';
        }
        if (phase > 0) {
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
System.assertEquals(0, [SELECT COUNT() FROM Task WHERE WhatId IN :samples]);
List<String> expected = new List<String>{
    '1,0,0,1', '1,0,0,1', '1,1,1,1', '1,1,1,1', '1,1,1,1', '1,1,1,1'
};
System.assertEquals(expected, results, 'Insert, edit, qualify, exit, re-enter, edit');
