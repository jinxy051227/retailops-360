public with sharing class RetailOpsPilot {
    private static final String TAG = '[ROPS-UAT] ';
    private static final String CALLBACK = '売場確認・お客様への折り返し';
    private static final Set<String> AREAS = new Set<String>{'Seafood','Produce','Grocery','Checkout','Other'};
    private static final Set<String> TYPES = new Set<String>{'Complaint','Other','Out of Stock','Product Inquiry'};
    public class PilotException extends Exception {}
    private static void require(Boolean ok, String message) {
        if (ok != true) throw new PilotException(message);
    }
    private static void guard() {
        Organization o = [SELECT OrganizationType,IsSandbox FROM Organization LIMIT 1];
        require(o.IsSandbox || o.OrganizationType == 'Developer Edition','検証組織専用です。');
        require(UserInfo.getUserType() == 'Standard','社内ユーザー専用です。');
    }
    @TestVisible private static Boolean supervisor() {
        Id uid = UserInfo.getUserId();
        User u = [SELECT Profile.PermissionsManageUsers FROM User WHERE Id=:uid LIMIT 1];
        if (u.Profile.PermissionsManageUsers) return true;
        return [SELECT count() FROM GroupMember WHERE UserOrGroupId=:uid AND
                Group.DeveloperName='RetailOps_Leads' AND Group.Type='Regular'] > 0;
    }
    private static Boolean sensitive(String msg) {
        return Pattern.compile('異物|異臭|カビ|かび|腐|下痢|腹痛|お腹|吐|アレル|食中毒|体調|けが|怪我|出血|期限切れ|気分が悪|不舒服|肚子|中毒|过敏|异物|异味|受伤|发霉|腹泻|呕吐').matcher(msg.replaceAll('\\s+','')).find();
    }
    private static void checkText(String value) {
        require(String.isNotBlank(value) && value.length()<=500,'1〜500文字で入力してください。');
        require(!Pattern.compile('@|[0-9０-９][0-9０-９ ー()－-]{8,}[0-9０-９]').matcher(value).find(),'連絡先や長い番号は保存できません。');
    }
    private static void logEntry(Id recordId,String value) {
        CaseComment entry = new CaseComment(ParentId=recordId,IsPublished=false,CommentBody=value);
        insert as user entry;
    }
    private static List<Task> pending(Id recordId) {
        return [SELECT Id, OwnerId, Status, CreatedDate FROM Task WHERE WhatId=:recordId
                AND Subject=:CALLBACK AND IsClosed=false WITH USER_MODE FOR UPDATE];
    }
    @RemoteAction
    public static String openCase(String key,String message,String area,String category,Boolean urgent) {
        guard();
        checkText(message);
        require(key!=null && Pattern.matches('[a-f0-9]{32}',key),'受付キーが無効です。');
        require(AREAS.contains(area) && TYPES.contains(category),'分類と売場を確認してください。');
        String title=TAG+key;
        List<Case> previous=[SELECT Id,Description FROM Case WHERE Subject=:title AND CreatedById=:UserInfo.getUserId() WITH USER_MODE LIMIT 1];
        if(!previous.isEmpty()){
            require(previous[0].Description==message,'新しい受付を開始してください。');
            return String.valueOf(previous[0].Id);
        }
        if(sensitive(message)) category='Complaint';
        Case item=new Case(Subject=title,Description=message,Origin='Phone',
            Priority=(urgent==true || category=='Complaint')?'High':'Medium',
            Store_Area__c=area,Issue_Category__c=category);
        Savepoint sp=Database.setSavepoint();
        try {
            insert as user item;
            if(item.Priority=='High')require(pending(item.Id).size()==1,'折り返しの作成を確認できません。Flow を確認してください。');
            logEntry(item.Id,'受付 / '+area+' / '+category+' / '+item.Priority);
            Database.releaseSavepoint(sp);
            return String.valueOf(item.Id);
        } catch(Exception e){Database.rollback(sp);Database.releaseSavepoint(sp);throw e;}
    }
    @RemoteAction
    public static String changeCase(Id recordId, String version, String operation, String note) {
        guard();
        checkText(note);
        Savepoint sp=Database.setSavepoint();
        try {
            Case item=[SELECT Id,Subject,Description,OwnerId,Status,IsClosed,Priority,Issue_Category__c,LastModifiedDate
                       FROM Case WHERE Id=:recordId WITH USER_MODE FOR UPDATE];
            require(item.Subject!=null && item.Subject.startsWith(TAG) && !item.IsClosed,'対象外または完了済みです。');
            Integer n=[SELECT count() FROM CaseComment WHERE ParentId=:recordId WITH USER_MODE];
            require(version==String.valueOf(item.LastModifiedDate.getTime())+'-'+n,'変更があります。再読込してください。');
            Boolean lead=supervisor();
            Boolean mine=item.OwnerId==UserInfo.getUserId();
            List<Task> tasks=pending(recordId);
            require(tasks.size()<=1,'重複した ToDo を確認してください。');
            String action;
            Case patch=new Case(Id=item.Id);
            Task taskPatch=tasks.isEmpty()?null:new Task(Id=tasks[0].Id);
            if(operation=='take'){
                require(!mine,'すでに自分の担当です。');
                require(lead || item.Status=='Working','引き継ぎ待ちの案件のみ受け取れます。');
                patch.OwnerId=UserInfo.getUserId();
                patch.Status='New';
                if(!tasks.isEmpty()) taskPatch.OwnerId=UserInfo.getUserId();
                action='担当受入';
            } else {
                require(mine || lead,'担当者または責任者のみ操作できます。');
                if(operation=='handoff'){
                    patch.Status='Working';
                    action='引き継ぎ依頼';
                } else if(operation=='raise'){
                    require(item.Priority!='High','すでに高優先度です。');
                    patch.Priority='High';
                    action='優先度変更';
                } else if(operation=='finish'){
                    require(lead || (item.Issue_Category__c!='Complaint' && !(item.Description==null || sensitive(item.Description))),'苦情の完了には責任者の確認が必要です。');
                    require(item.Priority!='High'||tasks.size()==1,'未完了の折り返しが見つかりません。');
                    if(!tasks.isEmpty()) taskPatch.Status='Completed';
                    patch.Status='Closed';
                    action=lead?'責任者確認・完了':'完了';
                } else if(operation=='note')action='メモ';
                else throw new PilotException('操作が無効です。');
            }
            if(operation!='note')update as user patch;
            if(operation=='raise')require(pending(recordId).size()==1,'Flow の作成結果を確認してください。');
            if((operation=='finish'||operation=='take')&&!tasks.isEmpty())update as user taskPatch;
            logEntry(recordId,action+' / '+note);
            Database.releaseSavepoint(sp);
            return action;
        }catch(Exception e){Database.rollback(sp);Database.releaseSavepoint(sp);throw e;}
    }
    @RemoteAction
    public static String board(Boolean closed) {
        guard();
        String mask=TAG+'%';
        Boolean mode=closed==true;
        List<Case> rows=[SELECT Id,CaseNumber,CreatedDate,LastModifiedDate,Description,Priority,Status,OwnerId,Owner.Name,
            Store_Area__c,Issue_Category__c,(SELECT CommentBody,CreatedBy.Name,CreatedDate FROM CaseComments ORDER BY CreatedDate DESC)
            FROM Case WHERE Subject LIKE :mask AND IsClosed=:mode WITH USER_MODE ORDER BY CreatedDate ASC LIMIT 101];
        Set<Id> ids=new Map<Id,Case>(rows).keySet();
        Map<Id,Long> due=new Map<Id,Long>();
        for(Task t:[SELECT WhatId,CreatedDate FROM Task WHERE WhatId IN :ids AND Subject=:CALLBACK AND IsClosed=false WITH USER_MODE ORDER BY CreatedDate DESC]){
            due.put(t.WhatId,t.CreatedDate.addMinutes(30).getTime());
        }
        List<Object> items=new List<Object>();
        for(Case c:rows){
            List<Object> history=new List<Object>();
            for(CaseComment cc:c.CaseComments)history.add(new List<Object>{cc.CreatedDate.getTime(),cc.CreatedBy.Name,cc.CommentBody});
            items.add(new Map<String,Object>{
                'id'=>c.Id,'number'=>c.CaseNumber,'created'=>c.CreatedDate.getTime(),
                'version'=>String.valueOf(c.LastModifiedDate.getTime())+'-'+history.size(),
                'text'=>c.Description,'cat'=>c.Issue_Category__c,'area'=>c.Store_Area__c,'high'=>c.Priority=='High',
                'mine'=>c.OwnerId==UserInfo.getUserId(),'owner'=>c.Owner.Name,'waiting'=>c.Status=='Working',
                'history'=>history,'due'=>due.get(c.Id)
            });
        }
        return JSON.serialize(new Map<String,Object>{'lead'=>supervisor(),'items'=>items,'now'=>DateTime.now().getTime()});
    }
}
