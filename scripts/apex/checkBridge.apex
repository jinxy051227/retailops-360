Integer baseline = [SELECT count() FROM Case WHERE Subject='RetailOps synthetic probe'];
System.assertEquals(1, RetailOpsBridge.probe('High','Complaint','Seafood'));
System.assertEquals(0, RetailOpsBridge.probe('Medium','Product Inquiry','Produce'));
System.assertEquals(-1, RetailOpsBridge.probe('High','Other','unknown'));
System.assertEquals(baseline,[SELECT count() FROM Case WHERE Subject='RetailOps synthetic probe']);
System.assertEquals(new List<Integer>{0,0},RetailOpsBridge.counts(new List<Id>{null, UserInfo.getUserId()}));
