sap.ui.define([
    "./BaseObject"
], function (BaseObject) {
    "use strict";
    return BaseObject.extend("com.kpo.supplierreport.model.RoKCitizen", {
        constructor: function (data) {
            BaseObject.call(this, {});
            data = data || {};

            // Keys
            this.ID = data.ID || null;                     // Edm.Guid
            this.parentKey_ID = data.parentKey_ID || null; // Edm.Guid

            // Audit
            this.createdAt = data.createdAt || null;       // Edm.DateTimeOffset
            this.createdBy = data.createdBy || "";
            this.modifiedAt = data.modifiedAt || null;     // Edm.DateTimeOffset
            this.modifiedBy = data.modifiedBy || "";

            // Business fields
            this.companyName = data.totalPayrollPercent || "";
            this.reportingPeriod = data.reportingPeriod || null;
            this.totalPayrollPercent = data.totalPayrollPercent;
            this.kazakhCitizenPayrollPercent = data.kazakhCitizenPayrollPercent;
            this.comment = data.comment || ""
        }
    });
});
