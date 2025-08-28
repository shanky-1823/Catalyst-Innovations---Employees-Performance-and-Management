import { LightningElement, api, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getEmployeeData from '@salesforce/apex/PerformanceController.getEmployeeData';
import getKpiForEdit from '@salesforce/apex/PerformanceController.getKpiForEdit';
import saveKpi from '@salesforce/apex/PerformanceController.saveKpi';
import { refreshApex } from '@salesforce/apex';

export default class EmployeeKpiAndCareerPlan extends LightningElement {
    // The record ID of the Employee__c record on the page.
    @api recordId;

    // Use @track to make the object reactive for editing
    @track currentKpi = {};
    
    // Wire properties to refresh data easily
    wiredKpisResult;

    kpis;
    careerPlans;
    isDataLoaded = false;
    error;

    // Default mode is 'view'
    mode = 'view'; // 'view', 'create', 'edit'

    // Wire method to get employee data (KPIs and Career Plans) from Apex.
    @wire(getEmployeeData, { employeeId: '$recordId' })
    wiredEmployeeData(result) {
        this.wiredKpisResult = result;
        const { data, error } = result;
        if (data) {
            this.kpis = data.kpis;
            this.careerPlans = data.careerPlans;
            this.isDataLoaded = true;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.isDataLoaded = true;
            this.kpis = undefined;
            this.careerPlans = undefined;
            this.handleError(error, 'Error retrieving employee data.');
        }
    }

    // --- Mode Management ---
    get isViewMode() {
        return this.mode === 'view';
    }

    get isCreateMode() {
        return this.mode === 'create';
    }

    get isEditMode() {
        return this.mode === 'edit';
    }

    handleAddKpi() {
        this.mode = 'create';
        this.currentKpi = {
            sobjectType: 'KPI__c',
            Employee__c: this.recordId
        };
    }

    handleEditKpi(event) {
        const kpiId = event.target.dataset.id;
        this.mode = 'edit';
        getKpiForEdit({ kpiId: kpiId })
            .then(result => {
                this.currentKpi = result;
                this.error = undefined;
            })
            .catch(error => {
                this.handleError(error, 'Error fetching KPI for editing.');
            });
    }

    handleCancel() {
        this.mode = 'view';
        this.currentKpi = {}; // Reset the current KPI
    }

    // --- Form Handling ---
    handleInputChange(event) {
        const field = event.target.dataset.id;
        this.currentKpi[field] = event.target.value;
    }

    handleSaveKpi() {
        saveKpi({ kpi: this.currentKpi })
            .then(() => {
                this.showToast('Success', 'KPI saved successfully!', 'success');
                this.handleCancel(); // Switch back to view mode
                return refreshApex(this.wiredKpisResult);
            })
            .catch(error => {
                this.handleError(error, 'Error saving KPI.');
            });
    }

    // --- Helper Methods ---
    handleError(error, defaultMessage) {
        let message = defaultMessage;
        if (error.body && error.body.message) {
            message = error.body.message;
        } else if (typeof error === 'string') {
            message = error;
        }
        this.showToast('Error', message, 'error');
        console.error('An error occurred:', error);
    }
    
    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: title,
                message: message,
                variant: variant
            })
        );
    }
}