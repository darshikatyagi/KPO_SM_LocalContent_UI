sap.ui.define([
    "./BaseObject"
], function (BaseObject) {
    "use strict";
    return BaseObject.extend("com.kpo.supplierreport.model.KPOEmployeesWKO", {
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
            this.contractorName = data.contractorName || "";
            this.totalEmployees = data.totalEmployees ?? null;                 // Edm.Int32
            this.rokCitizenEmployeesWKO = data.rokCitizenEmployeesWKO ?? null; // Edm.Int32
            this.foreignEmployeesWKO = data.foreignEmployeesWKO ?? null;       // Edm.Int32
            this.comment = data.comment || ""
        }
    });
});
