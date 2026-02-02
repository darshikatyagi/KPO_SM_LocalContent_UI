sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("com.kpo.supplierreport.controller.Home", {
    onInit: function () {
      this._callSecurityRolesAction();
    },
    _callSecurityRolesAction: function () {
      let oModel = this.getOwnerComponent().getModel();
      oModel.callFunction("/securityAction", {
        method: "POST",
        success: function (oData) {
          console.log("Security roles data", oData)
          let securityRoles = JSON.parse(oData.securityAction)
          if (
            securityRoles.Update === true &&
            securityRoles.Workflow === true &&
            !securityRoles.Create 
          ) {
            this.getView().getModel("appModel").setProperty("/ModeManualTrigger", "Invisible")
          }
          else{
            this.getView().getModel("appModel").setProperty("/ModeManualTrigger", "Visible")
          }
        }.bind(this),
        error: function (oError) {
          console.error("Action call failed:", oError);
        }
      });
    },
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
