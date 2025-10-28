sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
  ],
  function (BaseController, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return BaseController.extend(
      "com.kpo.supplierreport.controller.ManualTrigger",
      {
        onInit: function () {
          // Load sample JSON data
          var oModel = new JSONModel();
          oModel.setData({
            Suppliers: [
              // {
              //   SupplierId: "S000001",
              //   SupplierName: "ABC Industries",
              //   ContractNumber: "CW1001",
              //   ContractDescription: "Supply of raw materials",
              //   ContractDate: "2025-02-15",
              // },
              // {
              //   SupplierId: "S000002",
              //   SupplierName: "XYZ Manufacturing",
              //   ContractNumber: "CW1002",
              //   ContractDescription: "Maintenance services",
              //   ContractDate: "2025-03-05",
              // },
              // {
              //   SupplierId: "S000003",
              //   SupplierName: "Global Traders",
              //   ContractNumber: "CW1003",
              //   ContractDescription: "Logistics and shipping",
              //   ContractDate: "2025-01-20",
              // },
              // {
              //   SupplierId: "S000004",
              //   SupplierName: "Tech Solutions Ltd.",
              //   ContractNumber: "CW1004",
              //   ContractDescription: "IT infrastructure support",
              //   ContractDate: "2025-02-28",
              // },
            ],
          });

          // Set model globally for the app
          this.getView().setModel(oModel, "oModel");
        },
        onSendRequest: async function () {
          let oTable = this.getView().byId("idSupplierTable");
          let aSelectedItems = oTable.getSelectedItems();

          if (aSelectedItems.length === 0) {
            MessageToast.show("Please select at least one supplier.");
            return;
          }

          let aSuppliers = aSelectedItems.map(oItem => {
            let oObj = oItem.getBindingContext("oModel").getObject();
            return {
              contractNumber: oObj.ContractNumber,
              contractDescription: oObj.ContractDescription,
              supplierId: oObj.SupplierId,
              supplierName: oObj.SupplierName
            };
          });

          console.log("Suppliers selected for request:", aSuppliers);
          this.getView().setBusy(true);

          try {
            // Sequentially create each record to avoid duplicate ID issue
            for (const oSupplier of aSuppliers) {
              await this._postRecordsViaOData(oSupplier);
            }

            this.getView().setBusy(false);
            MessageToast.show(`${aSuppliers.length} supplier requests sent successfully.`);
            this.getOwnerComponent().getRouter().navTo("RouteHomePage");

          } catch (error) {
            this.getView().setBusy(false);
            console.error("Error while sending requests:", error);
            MessageToast.show("Error while sending one or more requests.");
          }
        },


        _postRecordsViaOData: function (oPayload) {
          let oModel = this.getOwnerComponent().getModel();

          // Wrap OData create in a Promise
          return new Promise((resolve, reject) => {
            oModel.create("/LocalContentHeader_T", oPayload, {
              success: function (oResponse) {
                console.log("Created:", oResponse);
                resolve(oResponse);
              },
              error: function (oError) {
                console.error("Error creating entry:", oError);
                reject(oError);
              }
            });
          });
        },

        onSearch: function () {
          this.getView().setBusy(true);
          let oODataModel = this.getOwnerComponent().getModel();

          oODataModel.callFunction("/getManualTriggerData", {
            method: "POST",
            success: function (oData) {
              this.getView().setBusy(false);
              debugger;
              // Parse the response data
              let aParsedData = JSON.parse(oData.getManualTriggerData);
              if(aParsedData.ErrorCode){
                 this.getView().setBusy(false);
                MessageBox.error(aParsedData.ErrorMessage)
                return;
              }

              let aSuppliers = aParsedData.map(item => ({
                SupplierId: item.supplierId || "",
                SupplierName: item.supplierName || "",
                ContractNumber: item.contractNumber || "",
                ContractDescription: item.contractDescription || "",
                ContractDate: item.reportingPeriod || "",
                // ReportingPeriod: item.reportingPeriod || "",
                // ReportingQuarter: item.reportingQuarter || ""
              }));

              let oJsonModel = this.getView().getModel("oModel");
              if (oJsonModel) {
                oJsonModel.setProperty("/Suppliers", aSuppliers);
              } else {
                oJsonModel = new sap.ui.model.json.JSONModel({ Suppliers: aSuppliers });
                this.getView().setModel(oJsonModel, "oModel");
              }

              console.log("Updated JSON Model:", oJsonModel.getData());
            }.bind(this),

            error: function (oError) {
              this.getView().setBusy(false);
              console.error("Action call failed:", oError);
            }.bind(this)
          });
        }

      }
    );
  }
);
