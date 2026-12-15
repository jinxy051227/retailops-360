public with sharing class RetailOpsBridge {
    // Read-only action. Do not expose customer text or task IDs.
    @InvocableMethod(label='RetailOps Open Callback Count' description='Count visible open store callbacks for each Case ID.')
    public static List<Integer> counts(List<Id> caseIds) {
        Set<Id> targets = new Set<Id>();
        for (Id item : caseIds) {
            if (item != null && item.getSObjectType() == Case.SObjectType) targets.add(item);
        }
        Map<Id, Integer> totals = new Map<Id, Integer>();
        if (!targets.isEmpty()) {
            for (AggregateResult row : [
                SELECT WhatId, COUNT(Id) qty FROM Task
                WHERE WhatId IN :targets AND IsClosed = false
                AND Subject = '売場確認・お客様への折り返し'
                WITH USER_MODE GROUP BY WhatId
            ]) {
                totals.put((Id)row.get('WhatId'), (Integer)row.get('qty'));
            }
        }
        List<Integer> result = new List<Integer>();
        for (Id item : caseIds) result.add(totals.containsKey(item) ? totals.get(item) : 0);
        return result;
    }

    // No customer content or IDs accepted. Exercise the active flow on synthetic data.
    @RemoteAction
    public static Integer probe(String priority, String category, String area) {
        Organization orgInfo = [SELECT OrganizationType, IsSandbox FROM Organization LIMIT 1];
        if (orgInfo.OrganizationType != 'Developer Edition' && !orgInfo.IsSandbox) return -1;
        if (!new Set<String>{'High','Medium'}.contains(priority) ||
            !new Set<String>{'Complaint','Other','Out of Stock','Product Inquiry'}.contains(category) ||
            !new Set<String>{'Seafood','Produce','Grocery','Checkout','Other'}.contains(area)) return -1;
        Savepoint sp = Database.setSavepoint();
        try {
            Case sample = new Case(Subject='RetailOps synthetic probe', Origin='Phone',
                Priority=priority, Issue_Category__c=category, Store_Area__c=area);
            insert as user sample;
            return counts(new List<Id>{sample.Id})[0];
        } finally {
            Database.rollback(sp);
        }
    }
}
