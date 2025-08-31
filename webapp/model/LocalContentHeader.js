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
      this.supplierName = data.supplierName || "";
      this.reportingPeriod = data.reportingPeriod || "";
      this.status = this.statusMap(data.status_ID) || "";
    },
    statusMap: function (statusId) {
      if (statusId == "1") {
        return "Requested";
      }
      if (statusId == "2") {
        return "Under Review";
      }
    },
  });
});
