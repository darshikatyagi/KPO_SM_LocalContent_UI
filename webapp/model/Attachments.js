sap.ui.define([
    "./BaseObject"
], function (BaseObject) {
    "use strict";
    return BaseObject.extend("com.kpo.supplierreport.model.ContractorEmployees", {
        constructor: function (data) {
            BaseObject.call(this, {});
            data = data || {};

            // Keys
            this.ID = data.ID || null;                     
            this.Parentkey_ID = data.Parentkey_ID || null; 

            // Audit
            this.createdAt = data.createdAt || null;   
            this.createdBy = data.createdBy || "";
            this.modifiedAt = data.modifiedAt || null; 
            this.modifiedBy = data.modifiedBy || "";

            // Business fields (note: strings per metadata)
            this.fileName = data.fileName || "";      
            this.fileType = data.fileType || "";
        }
    });
});
