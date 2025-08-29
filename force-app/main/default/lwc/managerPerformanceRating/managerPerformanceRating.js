import { LightningElement, api, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getOverallRatingPicklistValues from '@salesforce/apex/PerformanceController.getOverallRatingPicklistValues';
import getSectionRatingPicklistValues from '@salesforce/apex/PerformanceController.getSectionRatingPicklistValues';
import savePerformanceRating from '@salesforce/apex/PerformanceController.savePerformanceRating';

export default class ManagerPerformanceRating extends LightningElement {
    @api employeeId;
    @api employeeName;
    overallRating;
    sectionRating;
    notes = '';
    overallRatingOptions = [];
    sectionRatingOptions = [];

    @wire(getOverallRatingPicklistValues)
    wiredOverallRatings({ error, data }) {
        if (data) {
            this.overallRatingOptions = data.map(value => ({
                label: value,
                value: value
            }));
        } else if (error) {
            this.handleError(error, 'Error retrieving Overall Rating picklist values');
        }
    }

    @wire(getSectionRatingPicklistValues)
    wiredSectionRatings({ error, data }) {
        if (data) {
            this.sectionRatingOptions = data.map(value => ({
                label: value,
                value: value
            }));
        } else if (error) {
            this.handleError(error, 'Error retrieving Section Rating picklist values');
        }
    }

    handleOverallRatingChange(event) {
        this.overallRating = event.detail.value;
    }

    handleSectionRatingChange(event) {
        this.sectionRating = event.detail.value;
    }

    handleNotesChange(event) {
        this.notes = event.detail.value;
    }

    handleSave() {
        if (!this.overallRating || !this.sectionRating) {
            this.showToast('Error', 'Please select both an Overall Rating and a Section Rating.', 'error');
            return;
        }

        savePerformanceRating({
            employeeId: this.employeeId,
            overallRating: this.overallRating,
            sectionRating: this.sectionRating,
            notes: this.notes
        })
            .then(() => {
                this.showToast('Success', 'Performance rating saved successfully!', 'success');
            })
            .catch(error => {
                this.handleError(error, 'Error saving performance rating.');
            });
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
}