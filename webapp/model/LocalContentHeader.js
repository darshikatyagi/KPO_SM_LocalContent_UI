sap.ui.define(["./BaseObject"], function (BaseObject) {
  "use strict";
  return BaseObject.extend("com.kpo.supplierreport.model.LocalContentHeader", {
    constructor: function (data) {
      BaseObject.call(this, {});
      data = data || {};

      // Keys
      this.ID = data.ID || null; // Edm.Guid

      // Audit
      this.createdAt = data.createdAt || null; // Edm.DateTimeOffset
      this.createdBy = data.createdBy || "";
      this.modifiedAt = data.modifiedAt || null; // Edm.DateTimeOffset
      this.modifiedBy = data.modifiedBy || "";

      // Business fields
      this.contractNumber = data.contractNumber || "";
      this.contractDescription = data.contractDescription || "";
      this.contractSubject = data.contractSubject || "";
      this.supplierName = data.supplierName || "";
      this.reportingYear = data.reportingYear || "";
      this.invoiceId = data.invoiceId || "";
      this.invoiceAmount = data.invoiceAmount || "";
      this.reportingQuarter = data.reportingQuarter || "";
      this.contractAwardDate = data.contractAwardDate || null;
      this.contractExpireDate = data.contractExpireDate || null;;
      this.purchaseType = data.purchaseType || "";
      this.bin = data.bin || "";
      this.address = data.address || "";
      this.totalContractValue = data.totalContractValue || "";
      this.currencyExchangeRate = data.currencyExchangeRate || "";
      this.status = data.statusDesc || "";
      this.status_ID = data.status_ID || "";
    },
   
  });
});
