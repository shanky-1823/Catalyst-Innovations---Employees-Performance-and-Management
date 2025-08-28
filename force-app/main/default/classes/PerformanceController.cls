// =================================================================
// File: PerformanceController.cls
// Apex controller for all performance management functionality.
// This single class supports both the manager and employee LWCs.
// =================================================================
public with sharing class PerformanceController {

    /**
     * @description Fetches all active KPI Parameters from Custom Metadata.
     * @return List of KPI_Parameter__mdt records.
     */
    @AuraEnabled(cacheable=true)
    public static List<KPI_Parameter__mdt> getKpiParameters() {
        return [SELECT Id, Label, Goal_Type__c, Goal_Value_Number__c, Goal_Value_Percentage__c FROM KPI_Parameter__mdt];
    }

    /**
     * @description Fetches KPIs and Career Plans for a specific employee.
     * @param employeeId The ID of the employee to query.
     * @return A map containing lists of KPI and Career Plan records.
     */
    @AuraEnabled(cacheable=true)
    public static Map<String, List<SObject>> getEmployeeData(String employeeId) {
        Map<String, List<SObject>> result = new Map<String, List<SObject>>();
        
        // Fetch KPIs for the employee
        List<KPI__c> kpis = [
            SELECT Id, Name, Due_Date__c, Goal__c, Status__c, Notes__c 
            FROM KPI__c 
            WHERE Employee__c = :employeeId
            ORDER BY Due_Date__c DESC
        ];
        
        // Fetch Career Plans for the employee
        List<Career_Plan__c> careerPlans = [
            SELECT Id, Name, Start_Date__c, End_Date__c, Goal__c, Status__c
            FROM Career_Plan__c
            WHERE Employee__c = :employeeId
            ORDER BY Start_Date__c DESC
        ];
        
        result.put('kpis', kpis);
        result.put('careerPlans', careerPlans);
        
        return result;
    }

    /**
     * @description Fetches a single KPI record for editing.
     * @param kpiId The ID of the KPI record to fetch.
     * @return The KPI__c record.
     */
    @AuraEnabled(cacheable=true)
    public static KPI__c getKpiForEdit(String kpiId) {
        return [SELECT Id, Name, Due_Date__c, Goal__c, Status__c, Notes__c FROM KPI__c WHERE Id = :kpiId LIMIT 1];
    }

    /**
     * @description Creates or updates a KPI__c record.
     * @param kpi The KPI__c record to insert or update.
     */
    @AuraEnabled
    public static void saveKpi(KPI__c kpi) {
        if (kpi.Id == null) {
            insert kpi;
        } else {
            update kpi;
        }
    }

    /**
     * @description Creates or updates a Career_Plan__c record.
     * @param careerPlan The Career_Plan__c record to insert or update.
     */
    @AuraEnabled
    public static void saveCareerPlan(Career_Plan__c careerPlan) {
        if (careerPlan.Id == null) {
            insert careerPlan;
        } else {
            update careerPlan;
        }
    }

    /**
     * @description Fetches the picklist values for the Overall Rating field.
     * @return A list of strings representing the picklist values.
     */
    @AuraEnabled(cacheable=true)
    public static List<String> getOverallRatingPicklistValues() {
        return getPicklistValues('Performance_Rating__c', 'Overall_Rating__c');
    }

    /**
     * @description Fetches the picklist values for the Section Rating field.
     * @return A list of strings representing the picklist values.
     */
    @AuraEnabled(cacheable=true)
    public static List<String> getSectionRatingPicklistValues() {
        return getPicklistValues('Performance_Rating__c', 'Section_Rating__c');
    }
    
    /**
     * @description Saves a new Performance Rating record.
     * @param ratingData A Map containing the overallRating, sectionRating, and notes.
     */
    @AuraEnabled
    public static void savePerformanceRating(String employeeId, String overallRating, String sectionRating, String notes) {
        // Create a new Performance_Rating__c record.
        Performance_Rating__c newRating = new Performance_Rating__c();
        
        // Assign the Employee ID from the method parameter.
        newRating.Employee__c = employeeId;
        
        // Assign the values from the method parameters.
        newRating.Overall_Rating__c = overallRating;
        newRating.Section_Rating__c = sectionRating;
        newRating.Notes__c = notes;
        
        // Insert the new record into the database.
        insert newRating;
    }
    
    /**
     * @description Helper method to get picklist values for a given object and field.
     * @param objectApiName The API name of the object.
     * @param fieldApiName The API name of the field.
     * @return A list of picklist values.
     */
    private static List<String> getPicklistValues(String objectApiName, String fieldApiName) {
        List<String> values = new List<String>();
        Schema.SObjectField field = Schema.getGlobalDescribe().get(objectApiName).getDescribe().fields.getMap().get(fieldApiName);
        if (field != null) {
            for (Schema.PicklistEntry entry : field.getDescribe().getPicklistValues()) {
                values.add(entry.getLabel());
            }
        }
        return values;
    }
}