sap.ui.define([
    "./BaseObject"
], function (BaseObject) {
    "use strict";
    return BaseObject.extend("com.kpo.supplierreport.model.LCCalculation", {
        constructor: function (data) {
            BaseObject.call(this, {});
            data = data || {};

            // Keys
            this.ID = data.ID || null;                      // Edm.Guid
            this.parentKey_ID = data.parentKey_ID || null;  // Edm.Guid

            // Audit
            this.createdAt = data.createdAt || null;        // Edm.DateTimeOffset
            this.createdBy = data.createdBy || "";
            this.modifiedAt = data.modifiedAt || null;      // Edm.DateTimeOffset
            this.modifiedBy = data.modifiedBy || "";

            // Business fields
            this.contractName = data.contractName || "";
            this.goodsWorksServiceName = data.goodsWorksServiceName || "";
            this.unit = data.unit || "";
            this.purchaseVolumePhysical = data.purchaseVolumePhysical ?? null; // Decimal(15,3)
            this.actualPurchaseValue = data.actualPurchaseValue ?? null;       // Decimal(15,3)
            this.mi = data.mi ?? null;                                         // Decimal(15,3)
            this.rj = data.rj ?? null;                                         // Decimal(15,3)
            this.localContentValue = data.localContentValue ?? null;           // Decimal(15,3)
            this.localContentServicePerc = data.localContentServicePerc ?? null; // Decimal(5,2)
            this.manufacturerName = data.manufacturerName || "";
            this.manufacturerBIN_IIN = data.manufacturerBIN_IIN || "";
            this.stKzCertificateNo = data.stKzCertificateNo || "";
            this.stKzCertificateDate = data.stKzCertificateDate || null;      // Edm.DateTime (Date)
            this.gwsCodeSkp = data.gwsCodeSkp || "";
            this.manufacturerRegion = data.manufacturerRegion || "";
            this.comment = data.comment || ""
        }
    });
});
