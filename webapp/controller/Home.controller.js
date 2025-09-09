sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("com.kpo.supplierreport.controller.Home", {
    onInit: function () { },
    onCreateButtonPress: function () {
      this.getOwnerComponent().getRouter().navTo("CreateLC");
    },
    onEditButtonPress: function () {
      const oSmartTable = this.byId("idLCSMTable");
      const oTable = oSmartTable.getTable(); // inner sap.m.Table
      const aSelectedItems = oTable.getSelectedItems();

      if (aSelectedItems.length === 0) {
        sap.m.MessageToast.show("Please select a row to edit.");
        return;
      }

      // Get first selected row
      const oContext = aSelectedItems[0].getBindingContext();
      const oData = oContext.getObject();

      this.getOwnerComponent().getRouter().navTo("UpdateLC", {
        param1: oData.ID
      });
    },
    onListItemPress: function (oEvent) {
      const oContext = oEvent.getSource().getBindingContext();
      const oData = oContext.getObject();

      this.getOwnerComponent().getRouter().navTo("UpdateLC", {
        param1: oData.ID
      });
    },

    onInitialise: function (oEvent) {
      const oSmartTable = oEvent.getSource();
      const oTable = oSmartTable.getTable(); // This is sap.m.Table

      // Set selection mode to single
      if (oTable.setMode) {
        oTable.setMode("SingleSelectLeft");
      }
    },
  });
});
