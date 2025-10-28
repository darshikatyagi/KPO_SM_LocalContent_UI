sap.ui.define([
    "./BaseObject"
], function (BaseObject) {
    "use strict";
    return BaseObject.extend("com.kpo.supplierreport.model.ContractorEmployees", {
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

            // Business fields (note: strings per metadata)
            this.contractorName = data.contractorName || "";       // Edm.String
            this.totalEmployees = data.totalEmployees || "";       // Edm.String
            this.rokCitizenEmployees = data.rokCitizenEmployees || ""; // Edm.String
            this.foreignEmployees = data.foreignEmployees || ""; // Edm.String
            this.comment = data.comment || ""
        }
    });
});
