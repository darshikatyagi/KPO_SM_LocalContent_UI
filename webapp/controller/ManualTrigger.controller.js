sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
  ],
  function (BaseController, JSONModel, MessageToast) {
    "use strict";

    return BaseController.extend(
      "com.kpo.supplierreport.controller.ManualTrigger",
      {
        onInit: function () {
          // Load sample JSON data
          var oModel = new JSONModel();
          oModel.setData({
            Suppliers: [
              {
                SupplierId: "S000001",
                SupplierName: "ABC Industries",
                ContractNumber: "CW1001",
                ContractDescription: "Supply of raw materials",
                ContractDate: "2025-02-15",
              },
              {
                SupplierId: "S000002",
                SupplierName: "XYZ Manufacturing",
                ContractNumber: "CW1002",
                ContractDescription: "Maintenance services",
                ContractDate: "2025-03-05",
              },
              {
                SupplierId: "S000003",
                SupplierName: "Global Traders",
                ContractNumber: "CW1003",
                ContractDescription: "Logistics and shipping",
                ContractDate: "2025-01-20",
              },
              {
                SupplierId: "S000004",
                SupplierName: "Tech Solutions Ltd.",
                ContractNumber: "CW1004",
                ContractDescription: "IT infrastructure support",
                ContractDate: "2025-02-28",
              },
            ],
          });

          // Set model globally for the app
          this.getView().setModel(oModel, "oModel");
        },
        onSendRequest: function () {
          let oTable = this.getView().byId("idSupplierTable");
          let aSelectedItems = oTable.getSelectedItems();

          if (aSelectedItems.length === 0) {
            MessageToast.show("Please select at least one supplier.");
            return;
          }

          let aSuppliers = aSelectedItems.map(function (oItem) {
            return oItem.getBindingContext("oModel").getObject();
          });

          aSuppliers= aSuppliers.map(function(oItem){

            let newObject = {

              contractNumber:oItem.ContractNumber,
               contractDescription:oItem.ContractDescription,
                supplierId:oItem.SupplierId,
                 supplierName:oItem.SupplierName,

            }

            return newObject;

          })

          for (let index=0; index< aSuppliers.length;index++){

            this._postRecordsViaOData(aSuppliers[index]);

  
          }

          // TODO: Send request to backend with supplier details
          console.log("Sending request for suppliers: ", aSuppliers);
          MessageToast.show(
            aSuppliers.length + " suppliers selected for request."
          );
        },

        _postRecordsViaOData: function (oPayload) {
          let oModel = this.getOwnerComponent().getModel();

          oModel.create("/LocalContentHeader_T", oPayload, {
            success: function (oResponse) {
              MessageToast.show("Request Sent to Suppliers");
            },

            error: function (oError) {
              MessageToast.show("Error While sending request to suppliers");
            },
          });
        },
      }
    );
  }
);
