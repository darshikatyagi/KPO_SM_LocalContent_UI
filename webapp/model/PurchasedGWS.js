sap.ui.define([
    "./BaseObject"
], function (BaseObject) {
    "use strict";
    return BaseObject.extend("com.kpo.supplierreport.model.PurchaseGWS", {
        constructor: function (data) {
            BaseObject.call(this, {});
            data = data || {};

            // Keys
            this.ID = data.ID || null;                          // Edm.Guid
            this.parentKey_ID = data.parentKey_ID || null;      // Edm.Guid

            // Audit
            this.createdAt = data.createdAt || null;            // Edm.DateTimeOffset
            this.createdBy = data.createdBy || "";              // Edm.String
            this.modifiedAt = data.modifiedAt || null;          // Edm.DateTimeOffset
            this.modifiedBy = data.modifiedBy || "";            // Edm.String

            // Business fields (exact names from metadata)
            this.purchaseCode = data.purchaseCode || "";
            this.contractNumber = data.contractNumber || "";
            this.purchaseMethod = data.purchaseMethod || "";
            this.contractSubject = data.contractSubject || "";
            this.contractAwardDate = data.contractAwardDate || null;   // Edm.DateTime (Date)
            this.contractExpiryDate = data.contractExpiryDate || null; // Edm.DateTime (Date)
            this.totalContractValue = data.totalContractValue ?? null;  // Edm.Decimal(15,3)
            this.supplierEntityForm = data.supplierEntityForm || "";
            this.countryOfResidency = data.countryOfResidency || "";
            this.supplierName = data.supplierName || "";
            this.supplierBIN_IIN = data.supplierBIN_IIN || "";
            this.supplierAddress = data.supplierAddress || "";
            this.gwsCode = data.gwsCode || "";
            this.gwsDescription = data.gwsDescription || "";
            this.unitMeasureCode = data.unitMeasureCode || "";
            this.procurementScopeVolume = data.procurementScopeVolume ?? null; // Decimal(15,3)
            this.actualProcurementAmount = data.actualProcurementAmount ?? null; // Decimal(15,3)
            this.stateRegActNumber = data.stateRegActNumber || "";
            this.localManufacturerBIN_IIN = data.localManufacturerBIN_IIN || "";
            this.ctKzCertificateNo = data.ctKzCertificateNo || "";
            this.ctKzCertificateDate = data.ctKzCertificateDate || null;      // Edm.DateTime (Date)
            this.localContentGoods = data.localContentGoods ?? null;           // Decimal(5,2)
            this.localContentServices = data.localContentServices ?? null;     // Decimal(5,2)
            this.comment = data.comment || ""
        }
    });
});
